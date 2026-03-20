import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateAnioVehiculoDto } from './dto/create-anio-vehiculo.dto';
import { UpdateAnioVehiculoDto } from './dto/update-anio-vehiculo.dto';
import { FiltrarAniosVehiculoDto } from './dto/filtrar-anios-vehiculo.dto';

@Injectable()
export class AniosVehiculoService {
  constructor(private prisma: PrismaService) {}

  async create(createAnioVehiculoDto: CreateAnioVehiculoDto, idUsuarioCreacion: number) {
    
    if (!idUsuarioCreacion) {
      throw new BadRequestException('ID de usuario de creación es requerido');
    }

    // Validar que el año no sea futuro más allá del próximo año
    const currentYear = new Date().getFullYear();
    if (createAnioVehiculoDto.anio > currentYear + 1) {
      throw new BadRequestException('No se pueden registrar años más allá del próximo año');
    }

    // Verificar que el año no exista
    const existingAnio = await this.prisma.anios_vehiculo.findUnique({
      where: { anio: createAnioVehiculoDto.anio },
    });

    if (existingAnio) {
      throw new ConflictException('Ya existe un registro para este año');
    }

    // Crear el año de vehículo
    const anio = await this.prisma.anios_vehiculo.create({
      data: {
        anio: createAnioVehiculoDto.anio,
        activo: createAnioVehiculoDto.activo ?? true,
        idUsuarioCreacion,
      },
    });

    return anio;
  }

  async findAll(filtros?: FiltrarAniosVehiculoDto) {
    const where: any = {};

    if (filtros) {
      if (filtros.anio) {
        where.anio = filtros.anio;
      } else {
        // Si se especifica rango de años
        if (filtros.anioDesde || filtros.anioHasta) {
          where.anio = {};
          if (filtros.anioDesde) {
            where.anio.gte = filtros.anioDesde;
          }
          if (filtros.anioHasta) {
            where.anio.lte = filtros.anioHasta;
          }
        }
      }
      
      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }
    }

    const anios = await this.prisma.anios_vehiculo.findMany({
      where,
      orderBy: [
        { anio: 'desc' } // Ordenar por año descendente (más recientes primero)
      ],
      include: {
        _count: {
          select: {
            vehiculos_infraccion_normalizado: true,
            vehiculos_oficiales: true,
          },
        },
      },
    });

    return anios;
  }

  async findOne(id: number) {
    const anio = await this.prisma.anios_vehiculo.findUnique({
      where: { idAnio: id },
      include: {
        vehiculos_oficiales: {
          take: 10,
          orderBy: { fechaRegistro: 'desc' },
          select: {
            idVehiculoOficial: true,
            placaVehiculo: true,
            vin: true,
            activo: true,
            marcas_vehiculo: {
              select: {
                nombre: true,
              },
            },
            submarcas_vehiculo: {
              select: {
                nombre: true,
              },
            },
            modelos_vehiculo: {
              select: {
                nombre: true,
              },
            },
            contribuyentes: {
              select: {
                nombre: true,
                apellidoPaterno: true,
                apellidoMaterno: true,
                razonSocial: true,
              },
            },
          },
        },
        _count: {
          select: {
            vehiculos_infraccion_normalizado: true,
            vehiculos_oficiales: true,
          },
        },
      },
    });

    if (!anio) {
      throw new NotFoundException('Año de vehículo no encontrado');
    }

    return anio;
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.anios_vehiculo.count();
    const activos = await this.prisma.anios_vehiculo.count({ where: { activo: true } });
    const inactivos = total - activos;

    const currentYear = new Date().getFullYear();

    // Estadísticas por década - obtener años con conteo de vehículos
    const aniosConConteo = await this.prisma.anios_vehiculo.findMany({
      where: { activo: true },
      select: {
        anio: true,
        _count: {
          select: {
            vehiculos_oficiales: true,
          },
        },
      },
      orderBy: {
        anio: 'desc',
      },
    });

    // Agrupar por décadas
    const decadas = aniosConConteo.reduce((acc, item) => {
      const decada = Math.floor(item.anio / 10) * 10;
      const decadaKey = `${decada}s`;
      
      if (!acc[decadaKey]) {
        acc[decadaKey] = {
          decada: decadaKey,
          anios: 0,
          totalVehiculos: 0,
        };
      }
      
      acc[decadaKey].anios++;
      acc[decadaKey].totalVehiculos += item._count.vehiculos_oficiales;
      
      return acc;
    }, {} as Record<string, any>);

    // Top 10 años con más vehículos registrados
    const topAniosConMasVehiculos = await this.prisma.anios_vehiculo.findMany({
      where: { activo: true },
      take: 10,
      orderBy: {
        vehiculos_oficiales: {
          _count: 'desc',
        },
      },
      select: {
        idAnio: true,
        anio: true,
        _count: {
          select: {
            vehiculos_infraccion_normalizado: true,
            vehiculos_oficiales: true,
          },
        },
      },
    });

    // Años recientes (últimos 10 años)
    const aniosRecientes = await this.prisma.anios_vehiculo.findMany({
      where: { 
        activo: true,
        anio: {
          gte: currentYear - 9, // Últimos 10 años incluyendo el actual
        },
      },
      orderBy: { anio: 'desc' },
      select: {
        idAnio: true,
        anio: true,
        _count: {
          select: {
            vehiculos_oficiales: true,
            vehiculos_infraccion_normalizado: true,
          },
        },
      },
    });

    // Rango de años disponible
    const anioMasAntiguo = await this.prisma.anios_vehiculo.findFirst({
      where: { activo: true },
      orderBy: { anio: 'asc' },
      select: { anio: true },
    });

    const anioMasReciente = await this.prisma.anios_vehiculo.findFirst({
      where: { activo: true },
      orderBy: { anio: 'desc' },
      select: { anio: true },
    });

    return {
      total,
      activos,
      inactivos,
      rangoAnios: {
        masAntiguo: anioMasAntiguo?.anio,
        masReciente: anioMasReciente?.anio,
      },
      estadisticasPorDecada: Object.values(decadas),
      topAniosConMasVehiculos,
      aniosRecientes,
    };
  }

  async update(id: number, updateAnioVehiculoDto: UpdateAnioVehiculoDto, idUsuarioUltimaActualizacion: number) {
    // Verificar que el año existe
    const anioExistente = await this.prisma.anios_vehiculo.findUnique({
      where: { idAnio: id },
    });

    if (!anioExistente) {
      throw new NotFoundException('Año de vehículo no encontrado');
    }

    // Validar año si se está actualizando
    if (updateAnioVehiculoDto.anio) {
      const currentYear = new Date().getFullYear();
      if (updateAnioVehiculoDto.anio > currentYear + 1) {
        throw new BadRequestException('No se pueden registrar años más allá del próximo año');
      }

      // Verificar año único si se está cambiando
      if (updateAnioVehiculoDto.anio !== anioExistente.anio) {
        const existingAnio = await this.prisma.anios_vehiculo.findUnique({
          where: { anio: updateAnioVehiculoDto.anio },
        });

        if (existingAnio) {
          throw new ConflictException('Ya existe un registro para este año');
        }
      }
    }

    // Preparar datos para actualización
    const updateData: any = {
      ...(updateAnioVehiculoDto.anio && { anio: updateAnioVehiculoDto.anio }),
      ...(updateAnioVehiculoDto.activo !== undefined && { activo: updateAnioVehiculoDto.activo }),
      idUsuarioUltimaActualizacion,
    };

    // Actualizar el año
    const anio = await this.prisma.anios_vehiculo.update({
      where: { idAnio: id },
      data: updateData,
    });

    return anio;
  }

  async remove(id: number, idUsuarioUltimaActualizacion: number) {
    const anio = await this.prisma.anios_vehiculo.findUnique({
      where: { idAnio: id },
      include: {
        _count: {
          select: {
            vehiculos_infraccion_normalizado: true,
            vehiculos_oficiales: true,
          },
        },
      },
    });

    if (!anio) {
      throw new NotFoundException('Año de vehículo no encontrado');
    }

    // Verificar si tiene vehículos o infracciones asociadas
    const totalRelaciones = anio._count.vehiculos_infraccion_normalizado + 
                           anio._count.vehiculos_oficiales;

    if (totalRelaciones > 0) {
      throw new ConflictException(
        `No se puede eliminar el año ${anio.anio} porque tiene ${anio._count.vehiculos_oficiales} vehículos oficiales y ${anio._count.vehiculos_infraccion_normalizado} vehículos en infracciones registrados. Se realizará una desactivación en su lugar.`
      );
    }

    // Realizar soft delete
    const anioEliminado = await this.prisma.anios_vehiculo.update({
      where: { idAnio: id },
      data: { 
        activo: false,
        idUsuarioUltimaActualizacion
      },
    });

    return {
      message: 'Año de vehículo desactivado correctamente',
      anio: {
        idAnio: anioEliminado.idAnio,
        anio: anioEliminado.anio,
        activo: anioEliminado.activo,
      },
    };
  }

  async findByRango(anioDesde: number, anioHasta: number) {
    if (anioDesde > anioHasta) {
      throw new BadRequestException('El año inicial no puede ser mayor al año final');
    }

    const anios = await this.prisma.anios_vehiculo.findMany({
      where: { 
        activo: true,
        anio: {
          gte: anioDesde,
          lte: anioHasta,
        },
      },
      orderBy: { anio: 'desc' },
      include: {
        _count: {
          select: {
            vehiculos_oficiales: true,
            vehiculos_infraccion_normalizado: true,
          },
        },
      },
    });

    return {
      rangoSolicitado: {
        desde: anioDesde,
        hasta: anioHasta,
      },
      aniosEncontrados: anios.length,
      anios,
    };
  }

  async generarAniosAutomaticamente(anioInicio: number, anioFin: number, idUsuarioCreacion: number) {
    if (anioInicio > anioFin) {
      throw new BadRequestException('El año inicial no puede ser mayor al año final');
    }

    const currentYear = new Date().getFullYear();
    if (anioFin > currentYear + 1) {
      throw new BadRequestException('No se pueden registrar años más allá del próximo año');
    }

    const aniosCreados: any[] = [];
    const aniosExistentes: number[] = [];

    for (let anio = anioInicio; anio <= anioFin; anio++) {
      const existingAnio = await this.prisma.anios_vehiculo.findUnique({
        where: { anio },
      });

      if (existingAnio) {
        aniosExistentes.push(anio);
      } else {
        const nuevoAnio = await this.prisma.anios_vehiculo.create({
          data: {
            anio,
            activo: true,
            idUsuarioCreacion,
          },
        });
        aniosCreados.push(nuevoAnio);
      }
    }

    return {
      message: `Proceso completado. Se crearon ${aniosCreados.length} años nuevos.`,
      aniosCreados: aniosCreados.map(a => a.anio),
      aniosExistentes,
      totalProcesados: anioFin - anioInicio + 1,
    };
  }
}
