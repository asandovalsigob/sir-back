import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateObjetoRetiroDto } from './dto/create-objeto-retiro.dto';
import { UpdateObjetoRetiroDto } from './dto/update-objeto-retiro.dto';
import { FiltrarObjetosRetiroDto } from './dto/filtrar-objetos-retiro.dto';

@Injectable()
export class ObjetosRetiroService {
  constructor(
    private prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(createObjetoRetiroDto: CreateObjetoRetiroDto, idUsuarioCreacion: number) {
    if (!idUsuarioCreacion) {
      throw new BadRequestException('ID de usuario de creación es requerido');
    }

    // Generar código automáticamente
    const codigo = await this.codigoGenerator.generarCodigo('objetos_retiro');

    // Crear el objeto de retiro
    const objeto = await this.prisma.objetos_retiro.create({
      data: {
        codigo,
        nombre: createObjetoRetiroDto.nombre,
        descripcion: createObjetoRetiroDto.descripcion,
        requiereInventario: createObjetoRetiroDto.requiereInventario ?? true,
        requiereYarda: createObjetoRetiroDto.requiereYarda ?? false,
        requiereGrua: createObjetoRetiroDto.requiereGrua ?? false,
        activo: createObjetoRetiroDto.activo ?? true,
        idUsuarioCreacion,
      },
    });

    return objeto;
  }

  async findAll(filtros?: FiltrarObjetosRetiroDto) {
    const where: any = {};

    if (filtros) {
      if (filtros.codigo) {
        where.codigo = { contains: filtros.codigo, mode: 'insensitive' };
      }
      if (filtros.nombre) {
        where.nombre = { contains: filtros.nombre, mode: 'insensitive' };
      }
      if (filtros.requiereInventario !== undefined) {
        where.requiereInventario = filtros.requiereInventario;
      }
      if (filtros.requiereYarda !== undefined) {
        where.requiereYarda = filtros.requiereYarda;
      }
      if (filtros.requiereGrua !== undefined) {
        where.requiereGrua = filtros.requiereGrua;
      }
      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }
    }

    const objetos = await this.prisma.objetos_retiro.findMany({
      where,
      orderBy: [
        { nombre: 'asc' }
      ],
      include: {
        _count: {
          select: {
            retiros: true,
          },
        },
      },
    });

    return objetos;
  }

  async findOne(id: number) {
    const objeto = await this.prisma.objetos_retiro.findUnique({
      where: { idObjetoRetiro: id },
      include: {
        retiros: {
          take: 10,
          orderBy: { fechaRetiro: 'desc' },
          select: {
            idRetiro: true,
            folioRetiro: true,
            fechaRetiro: true,
            estadoRetiro: true,
            infracciones: {
              select: {
                folio: true,
                fechaHora: true,
              },
            },
            oficial_retiro: {
              select: {
                numeroOficial: true,
                nombre: true,
                apellidoPaterno: true,
              },
            },
          },
        },
        _count: {
          select: {
            retiros: true,
          },
        },
      },
    });

    if (!objeto) {
      throw new NotFoundException('Objeto de retiro no encontrado');
    }

    return objeto;
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.objetos_retiro.count();
    const activos = await this.prisma.objetos_retiro.count({ where: { activo: true } });
    const inactivos = total - activos;

    // Estadísticas por características
    const requierenInventario = await this.prisma.objetos_retiro.count({ 
      where: { requiereInventario: true, activo: true } 
    });
    const requierenYarda = await this.prisma.objetos_retiro.count({ 
      where: { requiereYarda: true, activo: true } 
    });
    const requierenGrua = await this.prisma.objetos_retiro.count({ 
      where: { requiereGrua: true, activo: true } 
    });

    // Top 10 objetos más utilizados en retiros
    const topObjetosUtilizados = await this.prisma.objetos_retiro.findMany({
      where: { activo: true },
      take: 10,
      orderBy: {
        retiros: {
          _count: 'desc',
        },
      },
      select: {
        idObjetoRetiro: true,
        codigo: true,
        nombre: true,
        requiereInventario: true,
        requiereYarda: true,
        requiereGrua: true,
        _count: {
          select: {
            retiros: true,
          },
        },
      },
    });

    // Objetos que requieren servicios especiales
    const objetosServiciosEspeciales = await this.prisma.objetos_retiro.findMany({
      where: { 
        activo: true,
        OR: [
          { requiereYarda: true },
          { requiereGrua: true },
        ],
      },
      select: {
        idObjetoRetiro: true,
        codigo: true,
        nombre: true,
        requiereInventario: true,
        requiereYarda: true,
        requiereGrua: true,
        _count: {
          select: {
            retiros: true,
          },
        },
      },
      orderBy: { nombre: 'asc' },
    });

    return {
      total,
      activos,
      inactivos,
      caracteristicas: {
        requierenInventario,
        requierenYarda,
        requierenGrua,
      },
      topObjetosMasUtilizados: topObjetosUtilizados,
      objetosConServiciosEspeciales: objetosServiciosEspeciales,
    };
  }

  async update(id: number, updateObjetoRetiroDto: UpdateObjetoRetiroDto, idUsuarioUltimaActualizacion: number) {
    // Verificar que el objeto existe
    const objetoExistente = await this.prisma.objetos_retiro.findUnique({
      where: { idObjetoRetiro: id },
    });

    if (!objetoExistente) {
      throw new NotFoundException('Objeto de retiro no encontrado');
    }

    // Preparar datos para actualización (sin código, no se permite modificar)
    const updateData: any = {
      ...(updateObjetoRetiroDto.nombre && { nombre: updateObjetoRetiroDto.nombre }),
      ...(updateObjetoRetiroDto.descripcion !== undefined && { descripcion: updateObjetoRetiroDto.descripcion }),
      ...(updateObjetoRetiroDto.requiereInventario !== undefined && { requiereInventario: updateObjetoRetiroDto.requiereInventario }),
      ...(updateObjetoRetiroDto.requiereYarda !== undefined && { requiereYarda: updateObjetoRetiroDto.requiereYarda }),
      ...(updateObjetoRetiroDto.requiereGrua !== undefined && { requiereGrua: updateObjetoRetiroDto.requiereGrua }),
      ...(updateObjetoRetiroDto.activo !== undefined && { activo: updateObjetoRetiroDto.activo }),
      idUsuarioUltimaActualizacion,
    };

    // Actualizar el objeto
    const objeto = await this.prisma.objetos_retiro.update({
      where: { idObjetoRetiro: id },
      data: updateData,
    });

    return objeto;
  }

  async remove(id: number, idUsuarioUltimaActualizacion: number) {
    const objeto = await this.prisma.objetos_retiro.findUnique({
      where: { idObjetoRetiro: id },
      include: {
        _count: {
          select: {
            retiros: true,
          },
        },
      },
    });

    if (!objeto) {
      throw new NotFoundException('Objeto de retiro no encontrado');
    }

    // Verificar si tiene retiros asociados
    if (objeto._count.retiros > 0) {
      throw new ConflictException(
        `No se puede eliminar el objeto de retiro porque tiene ${objeto._count.retiros} retiros registrados. Se realizará una desactivación en su lugar.`
      );
    }

    // Realizar soft delete
    const objetoEliminado = await this.prisma.objetos_retiro.update({
      where: { idObjetoRetiro: id },
      data: { 
        activo: false,
        idUsuarioUltimaActualizacion
      },
    });

    return {
      message: 'Objeto de retiro desactivado correctamente',
      objeto: {
        idObjetoRetiro: objetoEliminado.idObjetoRetiro,
        codigo: objetoEliminado.codigo,
        nombre: objetoEliminado.nombre,
        activo: objetoEliminado.activo,
      },
    };
  }

  async findByCaracteristicas(requiereYarda?: boolean, requiereGrua?: boolean, requiereInventario?: boolean) {
    const where: any = { activo: true };

    if (requiereYarda !== undefined) {
      where.requiereYarda = requiereYarda;
    }
    if (requiereGrua !== undefined) {
      where.requiereGrua = requiereGrua;
    }
    if (requiereInventario !== undefined) {
      where.requiereInventario = requiereInventario;
    }

    const objetos = await this.prisma.objetos_retiro.findMany({
      where,
      orderBy: { nombre: 'asc' },
      include: {
        _count: {
          select: {
            retiros: true,
          },
        },
      },
    });

    return objetos;
  }

  async obtenerRequisitos(id: number) {
    const objeto = await this.prisma.objetos_retiro.findUnique({
      where: { idObjetoRetiro: id },
      select: {
        idObjetoRetiro: true,
        codigo: true,
        nombre: true,
        descripcion: true,
        requiereInventario: true,
        requiereYarda: true,
        requiereGrua: true,
      },
    });

    if (!objeto) {
      throw new NotFoundException('Objeto de retiro no encontrado');
    }

    const requisitos: Array<{
      tipo: string;
      descripcion: string;
      obligatorio: boolean;
    }> = [];
    
    if (objeto.requiereInventario) {
      requisitos.push({
        tipo: 'inventario',
        descripcion: 'Se requiere realizar un inventario detallado de los bienes',
        obligatorio: true,
      });
    }

    if (objeto.requiereYarda) {
      requisitos.push({
        tipo: 'yarda',
        descripcion: 'El objeto debe ser trasladado a una yarda municipal',
        obligatorio: true,
      });
    }

    if (objeto.requiereGrua) {
      requisitos.push({
        tipo: 'grua',
        descripcion: 'Se requiere servicio de grúa para el traslado',
        obligatorio: true,
      });
    }

    return {
      objeto,
      requisitos,
      totalRequisitos: requisitos.length,
    };
  }
}
