import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateAccionDto } from './dto/create-accion.dto';
import { UpdateAccionDto } from './dto/update-accion.dto';
import { FiltrarAccionesDto, ActualizarOrdenAccionesDto } from './dto/filtrar-acciones.dto';

@Injectable()
export class AccionesService {
  constructor(private prisma: PrismaService) {}

  async create(createAccionDto: CreateAccionDto) {
    // Verificar que el módulo existe
    const modulo = await this.prisma.modulos.findUnique({
      where: { id_modulo: createAccionDto.id_modulo, activo: true },
    });

    if (!modulo) {
      throw new NotFoundException('El módulo especificado no existe o está inactivo');
    }

    // Verificar que no exista una acción con el mismo código en el módulo
    const accionExistente = await this.prisma.modulo_acciones.findFirst({
      where: {
        id_modulo: createAccionDto.id_modulo,
        codigo: createAccionDto.codigo,
      },
    });

    if (accionExistente) {
      throw new ConflictException(
        `Ya existe una acción con el código '${createAccionDto.codigo}' en este módulo`
      );
    }

    // Crear la acción
    const accion = await this.prisma.modulo_acciones.create({
      data: {
        id_modulo: createAccionDto.id_modulo,
        codigo: createAccionDto.codigo,
        nombre: createAccionDto.nombre,
        descripcion: createAccionDto.descripcion,
        requiere_autorizacion: createAccionDto.requiere_autorizacion ?? false,
        nivel_criticidad: createAccionDto.nivel_criticidad,
        orden_visualizacion: createAccionDto.orden_visualizacion ?? 1,
        activo: createAccionDto.activo ?? true,
      },
      include: {
        modulos: {
          select: {
            id_modulo: true,
            codigo: true,
            nombre: true,
            categoria: true,
          },
        },
      },
    });

    return accion;
  }

  async findAll(filtros?: FiltrarAccionesDto) {
    const where: any = {};

    if (filtros) {
      if (filtros.id_modulo) {
        where.id_modulo = filtros.id_modulo;
      }
      
      if (filtros.nivel_criticidad) {
        where.nivel_criticidad = filtros.nivel_criticidad;
      }
      
      if (filtros.requiere_autorizacion !== undefined) {
        where.requiere_autorizacion = filtros.requiere_autorizacion;
      }
      
      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }

      if (filtros.categoria) {
        where.modulo = {
          categoria: filtros.categoria,
        };
      }

      if (filtros.buscar) {
        where.OR = [
          { codigo: { contains: filtros.buscar, mode: 'insensitive' } },
          { nombre: { contains: filtros.buscar, mode: 'insensitive' } },
          { descripcion: { contains: filtros.buscar, mode: 'insensitive' } },
        ];
      }
    }

    return this.prisma.modulo_acciones.findMany({
      where,
      orderBy: [
        { modulos: { orden_visualizacion: 'asc' } },
        { orden_visualizacion: 'asc' },
        { nombre: 'asc' }
      ],
      include: {
        modulos: {
          select: {
            id_modulo: true,
            codigo: true,
            nombre: true,
            categoria: true,
            icono: true,
          },
        },
        _count: {
          select: {
            permisos: true,
            log_actividades: true,
          },
        },
      },
    });
  }

  async findByModulo(idModulo: number) {
    // Verificar que el módulo existe
    const modulo = await this.prisma.modulos.findUnique({
      where: { id_modulo: idModulo, activo: true },
    });

    if (!modulo) {
      throw new NotFoundException('Módulo no encontrado');
    }

    return this.prisma.modulo_acciones.findMany({
      where: {
        id_modulo: idModulo,
        activo: true,
      },
      orderBy: [
        { orden_visualizacion: 'asc' },
        { nombre: 'asc' }
      ],
      include: {
        modulos: {
          select: {
            id_modulo: true,
            codigo: true,
            nombre: true,
            categoria: true,
            icono: true,
          },
        },
        _count: {
          select: {
            permisos: true,
            log_actividades: true,
          },
        },
      },
    });
  }

  async findOne(id: number) {
    const accion = await this.prisma.modulo_acciones.findUnique({
      where: { id_modulo_accion: id },
      include: {
        modulos: {
          select: {
            id_modulo: true,
            codigo: true,
            nombre: true,
            descripcion: true,
            categoria: true,
            icono: true,
          },
        },
        permisos: {
          where: { activo: true },
          include: {
            roles: {
              select: {
                id_rol: true,
                codigo: true,
                nombre: true,
                departamento: true,
                categoria: true,
              },
            },
          },
        },
        _count: {
          select: {
            permisos: true,
            log_actividades: true,
          },
        },
      },
    });

    if (!accion) {
      throw new NotFoundException('Acción no encontrada');
    }

    return accion;
  }

  async update(id: number, updateAccionDto: UpdateAccionDto) {
    // Verificar que la acción existe
    const accionExistente = await this.prisma.modulo_acciones.findUnique({
      where: { id_modulo_accion: id },
    });

    if (!accionExistente) {
      throw new NotFoundException('Acción no encontrada');
    }

    // Si se actualiza el módulo, verificar que existe
    if (updateAccionDto.id_modulo && updateAccionDto.id_modulo !== accionExistente.id_modulo) {
      const modulo = await this.prisma.modulos.findUnique({
        where: { id_modulo: updateAccionDto.id_modulo, activo: true },
      });

      if (!modulo) {
        throw new NotFoundException('El módulo especificado no existe o está inactivo');
      }
    }

    // Si se actualiza el código, verificar que no exista otro con el mismo código en el módulo
    if (updateAccionDto.codigo && updateAccionDto.codigo !== accionExistente.codigo) {
      const moduloId = updateAccionDto.id_modulo || accionExistente.id_modulo;
      const accionConCodigo = await this.prisma.modulo_acciones.findFirst({
        where: {
          id_modulo: moduloId,
          codigo: updateAccionDto.codigo,
          id_modulo_accion: { not: id },
        },
      });

      if (accionConCodigo) {
        throw new ConflictException('Ya existe una acción con este código en el módulo');
      }
    }

    const accion = await this.prisma.modulo_acciones.update({
      where: { id_modulo_accion: id },
      data: {
        ...(updateAccionDto.id_modulo && { id_modulo: updateAccionDto.id_modulo }),
        ...(updateAccionDto.codigo && { codigo: updateAccionDto.codigo }),
        ...(updateAccionDto.nombre && { nombre: updateAccionDto.nombre }),
        ...(updateAccionDto.descripcion !== undefined && { descripcion: updateAccionDto.descripcion }),
        ...(updateAccionDto.requiere_autorizacion !== undefined && { requiere_autorizacion: updateAccionDto.requiere_autorizacion }),
        ...(updateAccionDto.nivel_criticidad !== undefined && { nivel_criticidad: updateAccionDto.nivel_criticidad }),
        ...(updateAccionDto.orden_visualizacion !== undefined && { orden_visualizacion: updateAccionDto.orden_visualizacion }),
        ...(updateAccionDto.activo !== undefined && { activo: updateAccionDto.activo }),
      },
      include: {
        modulos: {
          select: {
            id_modulo: true,
            codigo: true,
            nombre: true,
            categoria: true,
            icono: true,
          },
        },
      },
    });

    return accion;
  }

  async remove(id: number) {
    const accion = await this.prisma.modulo_acciones.findUnique({
      where: { id_modulo_accion: id },
      include: {
        _count: {
          select: {
            permisos: { where: { activo: true } },
          },
        },
      },
    });

    if (!accion) {
      throw new NotFoundException('Acción no encontrada');
    }

    // Verificar si la acción está siendo usada en permisos activos
    if (accion._count.permisos > 0) {
      throw new ConflictException(
        'No se puede eliminar la acción porque está siendo utilizada en permisos activos'
      );
    }

    // Realizar soft delete
    const accionEliminada = await this.prisma.modulo_acciones.update({
      where: { id_modulo_accion: id },
      data: { activo: false },
    });

    return {
      message: 'Acción eliminada correctamente',
      accion: accionEliminada,
    };
  }

  async actualizarOrden(actualizarOrdenDto: ActualizarOrdenAccionesDto) {
    const { acciones } = actualizarOrdenDto;

    // Validar que todas las acciones existen
    const accionesIds = acciones.map(a => a.id_modulo_accion);
    const accionesExistentes = await this.prisma.modulo_acciones.findMany({
      where: { id_modulo_accion: { in: accionesIds }, activo: true },
    });

    if (accionesExistentes.length !== acciones.length) {
      throw new BadRequestException('Una o más acciones no existen o están inactivas');
    }

    // Validar que no haya órdenes duplicados
    const ordenes = acciones.map(a => a.orden_visualizacion);
    const ordenesUnicos = new Set(ordenes);
    if (ordenes.length !== ordenesUnicos.size) {
      throw new BadRequestException('No puede haber órdenes de visualización duplicados');
    }

    // Actualizar en transacción
    const transacciones = acciones.map(({ id_modulo_accion, orden_visualizacion }) =>
      this.prisma.modulo_acciones.update({
        where: { id_modulo_accion },
        data: { orden_visualizacion },
      })
    );

    const accionesActualizadas = await this.prisma.$transaction(transacciones);

    return {
      message: 'Orden de acciones actualizado correctamente',
      acciones: accionesActualizadas,
    };
  }

  async obtenerNivelesCriticidad() {
    const niveles = await this.prisma.modulo_acciones.findMany({
      where: { 
        activo: true,
        nivel_criticidad: { not: null }
      },
      select: { nivel_criticidad: true },
      distinct: ['nivel_criticidad'],
      orderBy: { nivel_criticidad: 'asc' },
    });

    return niveles.map(n => n.nivel_criticidad).filter(Boolean);
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.modulo_acciones.count();
    const activas = await this.prisma.modulo_acciones.count({ where: { activo: true } });
    const inactivas = total - activas;

    const conAutorizacion = await this.prisma.modulo_acciones.count({
      where: { requiere_autorizacion: true, activo: true }
    });

    const porNivelCriticidad = await this.prisma.modulo_acciones.groupBy({
      by: ['nivel_criticidad'],
      where: { activo: true },
      _count: true,
    });

    const porModulo = await this.prisma.modulo_acciones.groupBy({
      by: ['id_modulo'],
      where: { activo: true },
      _count: true,
      _max: {
        orden_visualizacion: true,
      },
    });

    // Obtener información de los módulos para el conteo
    const modulosInfo = await this.prisma.modulos.findMany({
      where: { id_modulo: { in: porModulo.map(m => m.id_modulo) } },
      select: {
        id_modulo: true,
        codigo: true,
        nombre: true,
        categoria: true,
      },
    });

    const distribucionPorModulo = porModulo.map(pm => ({
      modulos: modulosInfo.find(m => m.id_modulo === pm.id_modulo),
      totalAcciones: pm._count,
      maxOrden: pm._max.orden_visualizacion,
    }));

    return {
      total,
      activas,
      inactivas,
      conAutorizacion,
      distribucionPorNivelCriticidad: porNivelCriticidad,
      distribucionPorModulo,
    };
  }

  async obtenerAccionesPorCategoria(categoria: string) {
    return this.prisma.modulo_acciones.findMany({
      where: {
        activo: true,
        modulos: {
          categoria: categoria,
          activo: true,
        },
      },
      orderBy: [
        { modulos: { orden_visualizacion: 'asc' } },
        { orden_visualizacion: 'asc' },
        { nombre: 'asc' }
      ],
      include: {
        modulos: {
          select: {
            id_modulo: true,
            codigo: true,
            nombre: true,
            categoria: true,
            icono: true,
          },
        },
      },
    });
  }

  async duplicarAccion(id: number, nuevoCodigo: string, nuevoNombre: string) {
    const accionOriginal = await this.prisma.modulo_acciones.findUnique({
      where: { id_modulo_accion: id },
    });

    if (!accionOriginal) {
      throw new NotFoundException('Acción original no encontrada');
    }

    // Verificar que no exista una acción con el nuevo código en el módulo
    const accionExistente = await this.prisma.modulo_acciones.findFirst({
      where: {
        id_modulo: accionOriginal.id_modulo,
        codigo: nuevoCodigo,
      },
    });

    if (accionExistente) {
      throw new ConflictException(
        `Ya existe una acción con el código '${nuevoCodigo}' en este módulo`
      );
    }

    const accionDuplicada = await this.prisma.modulo_acciones.create({
      data: {
        id_modulo: accionOriginal.id_modulo,
        codigo: nuevoCodigo,
        nombre: nuevoNombre,
        descripcion: accionOriginal.descripcion,
        requiere_autorizacion: accionOriginal.requiere_autorizacion,
        nivel_criticidad: accionOriginal.nivel_criticidad,
        orden_visualizacion: accionOriginal.orden_visualizacion + 1,
        activo: true,
      },
      include: {
        modulos: {
          select: {
            id_modulo: true,
            codigo: true,
            nombre: true,
            categoria: true,
            icono: true,
          },
        },
      },
    });

    return accionDuplicada;
  }
}
