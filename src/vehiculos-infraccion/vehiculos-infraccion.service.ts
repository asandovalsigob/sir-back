import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateVehiculoInfraccionDto } from './dto/create-vehiculo-infraccion.dto';
import { UpdateVehiculoInfraccionDto } from './dto/update-vehiculo-infraccion.dto';

@Injectable()
export class VehiculosInfraccionService {
  constructor(private prisma: PrismaService) {}

  async create(createVehiculoInfraccionDto: CreateVehiculoInfraccionDto) {
    // Verificar duplicados por placa capturada si existe
    if (createVehiculoInfraccionDto.placaCapturada) {
      const existingVehiculo = await this.prisma.vehiculos_infraccion.findFirst({
        where: {
          placaCapturada: createVehiculoInfraccionDto.placaCapturada,
        },
      });

      if (existingVehiculo) {
        throw new ConflictException(`Ya existe un vehículo registrado con la placa capturada: ${createVehiculoInfraccionDto.placaCapturada}`);
      }
    }

    return this.prisma.vehiculos_infraccion.create({
      data: createVehiculoInfraccionDto,
      include: {
        marcas_vehiculo_normalizada: true,
        submarcas_vehiculo_normalizada: true,
        modelos_vehiculo_normalizado: true,
        anios_vehiculo_normalizado: true,
        colores_vehiculo_normalizado: true,
        tipos_vehiculo_normalizado: true,
        usos_vehiculo_normalizado: true,
        estado_expedicion: true,
      },
    });
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    tipoIdentificacion?: string,
    estadoNormalizacion?: string,
    search?: string,
  ) {
    const skip = (page - 1) * limit;
    
    const where: any = {};

    if (tipoIdentificacion) {
      where.tipoIdentificacion = tipoIdentificacion;
    }

    if (estadoNormalizacion) {
      where.estadoNormalizacion = estadoNormalizacion;
    }

    if (search) {
      where.OR = [
        { placaCapturada: { contains: search, mode: 'insensitive' } },
        { numeroPermiso: { contains: search, mode: 'insensitive' } },
        { numeroEconomico: { contains: search, mode: 'insensitive' } },
        { marcaCapturada: { contains: search, mode: 'insensitive' } },
        { submarcaCapturada: { contains: search, mode: 'insensitive' } },
        { modeloCapturado: { contains: search, mode: 'insensitive' } },
        { colorCapturado: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [vehiculos, total] = await Promise.all([
      this.prisma.vehiculos_infraccion.findMany({
        where,
        skip,
        take: limit,
        include: {
          infracciones: {
            select: {
              idInfraccion: true,
              folio: true,
              fechaHora: true,
            },
          },
          marcas_vehiculo_normalizada: true,
          submarcas_vehiculo_normalizada: true,
          modelos_vehiculo_normalizado: true,
          anios_vehiculo_normalizado: true,
          colores_vehiculo_normalizado: true,
          tipos_vehiculo_normalizado: true,
          usos_vehiculo_normalizado: true,
          estado_expedicion: true,
        },
        orderBy: { fechaRegistro: 'desc' },
      }),
      this.prisma.vehiculos_infraccion.count({ where }),
    ]);

    return {
      data: vehiculos,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const vehiculo = await this.prisma.vehiculos_infraccion.findUnique({
      where: { idVehiculoInfraccion: id },
      include: {
        infracciones: {
          select: {
            idInfraccion: true,
            folio: true,
            fechaHora: true,
            tipos_infraccion: {
              select: {
                codigo: true,
                nombre: true,
                descripcion: true,
              },
            },
            contribuyentes: {
              select: {
                idContribuyente: true,
                nombre: true,
                apellidoPaterno: true,
                apellidoMaterno: true,
                razonSocial: true,
                rfc: true,
                tipoPersona: true,
              },
            },
          },
        },
        marcas_vehiculo_normalizada: true,
        submarcas_vehiculo_normalizada: true,
        modelos_vehiculo_normalizado: true,
        anios_vehiculo_normalizado: true,
        colores_vehiculo_normalizado: true,
        tipos_vehiculo_normalizado: true,
        usos_vehiculo_normalizado: true,
        estado_expedicion: true,
      },
    });

    if (!vehiculo) {
      throw new NotFoundException(`Vehículo de infracción con ID ${id} no encontrado`);
    }

    return vehiculo;
  }

  async update(id: number, updateVehiculoInfraccionDto: UpdateVehiculoInfraccionDto) {
    // Verificar que el vehículo existe
    const vehiculoExistente = await this.prisma.vehiculos_infraccion.findUnique({
      where: { idVehiculoInfraccion: id },
    });

    if (!vehiculoExistente) {
      throw new NotFoundException(`Vehículo de infracción con ID ${id} no encontrado`);
    }

    // Verificar duplicados por placa capturada si se está actualizando
    if (updateVehiculoInfraccionDto.placaCapturada && 
        updateVehiculoInfraccionDto.placaCapturada !== vehiculoExistente.placaCapturada) {
      const duplicateVehiculo = await this.prisma.vehiculos_infraccion.findFirst({
        where: {
          placaCapturada: updateVehiculoInfraccionDto.placaCapturada,
          idVehiculoInfraccion: { not: id },
        },
      });

      if (duplicateVehiculo) {
        throw new ConflictException(`Ya existe otro vehículo con la placa capturada: ${updateVehiculoInfraccionDto.placaCapturada}`);
      }
    }

    return this.prisma.vehiculos_infraccion.update({
      where: { idVehiculoInfraccion: id },
      data: {
        ...updateVehiculoInfraccionDto,
        fechaUltimaActualizacion: new Date(),
      },
      include: {
        marcas_vehiculo_normalizada: true,
        submarcas_vehiculo_normalizada: true,
        modelos_vehiculo_normalizado: true,
        anios_vehiculo_normalizado: true,
        colores_vehiculo_normalizado: true,
        tipos_vehiculo_normalizado: true,
        usos_vehiculo_normalizado: true,
        estado_expedicion: true,
      },
    });
  }

  async remove(id: number) {
    // Verificar que el vehículo existe
    const vehiculoExistente = await this.prisma.vehiculos_infraccion.findUnique({
      where: { idVehiculoInfraccion: id },
      include: {
        infracciones: true,
      },
    });

    if (!vehiculoExistente) {
      throw new NotFoundException(`Vehículo de infracción con ID ${id} no encontrado`);
    }

    // Si tiene infracciones asociadas, no se puede eliminar físicamente
    if (vehiculoExistente.infracciones && vehiculoExistente.infracciones.length > 0) {
      throw new ConflictException(
        `No se puede eliminar el vehículo porque tiene ${vehiculoExistente.infracciones.length} infracción(es) asociada(s). El vehículo se ha marcado como inactivo.`
      );
    }

    // Eliminación física si no tiene relaciones
    return this.prisma.vehiculos_infraccion.delete({
      where: { idVehiculoInfraccion: id },
    });
  }

  // MÉTODOS DE BÚSQUEDA ESPECÍFICOS

  async findByPlaca(placa: string) {
    if (!placa || placa.trim().length === 0) {
      throw new Error('La placa es requerida para la búsqueda');
    }

    return this.prisma.vehiculos_infraccion.findMany({
      where: {
        placaCapturada: {
          contains: placa.trim(),
          mode: 'insensitive',
        },
      },
      include: {
        infracciones: {
          select: {
            idInfraccion: true,
            folio: true,
            fechaHora: true,
          },
        },
        marcas_vehiculo_normalizada: true,
        submarcas_vehiculo_normalizada: true,
        modelos_vehiculo_normalizado: true,
        anios_vehiculo_normalizado: true,
        colores_vehiculo_normalizado: true,
        tipos_vehiculo_normalizado: true,
        usos_vehiculo_normalizado: true,
        estado_expedicion: true,
      },
      orderBy: { fechaRegistro: 'desc' },
    });
  }

  async findByEstadoNormalizacion(estado: string) {
    const estadosValidos = ['pendiente', 'normalizado', 'sin_coincidencia'];
    if (!estadosValidos.includes(estado)) {
      throw new Error(`Estado de normalización inválido. Debe ser uno de: ${estadosValidos.join(', ')}`);
    }

    return this.prisma.vehiculos_infraccion.findMany({
      where: {
        estadoNormalizacion: estado,
      },
      include: {
        infracciones: {
          select: {
            idInfraccion: true,
            folio: true,
            fechaHora: true,
          },
        },
        marcas_vehiculo_normalizada: true,
        submarcas_vehiculo_normalizada: true,
        modelos_vehiculo_normalizado: true,
        anios_vehiculo_normalizado: true,
        colores_vehiculo_normalizado: true,
        tipos_vehiculo_normalizado: true,
        usos_vehiculo_normalizado: true,
        estado_expedicion: true,
      },
      orderBy: { fechaRegistro: 'desc' },
    });
  }

  // MÉTODO DE NORMALIZACIÓN

  async normalizarVehiculo(id: number) {
    const vehiculo = await this.prisma.vehiculos_infraccion.findUnique({
      where: { idVehiculoInfraccion: id },
    });

    if (!vehiculo) {
      throw new NotFoundException(`Vehículo de infracción con ID ${id} no encontrado`);
    }

    // Aquí iría la lógica de normalización automática
    // Por ahora solo marcamos como normalizado
    return this.prisma.vehiculos_infraccion.update({
      where: { idVehiculoInfraccion: id },
      data: {
        estadoNormalizacion: 'normalizado',
        fechaUltimaActualizacion: new Date(),
      },
      include: {
        marcas_vehiculo_normalizada: true,
        submarcas_vehiculo_normalizada: true,
        modelos_vehiculo_normalizado: true,
        anios_vehiculo_normalizado: true,
        colores_vehiculo_normalizado: true,
        tipos_vehiculo_normalizado: true,
        usos_vehiculo_normalizado: true,
        estado_expedicion: true,
      },
    });
  }

  // MÉTODOS DE ESTADÍSTICAS

  async obtenerEstadisticas() {
    const [
      total,
      pendientes,
      normalizados,
      sinCoincidencia,
      vehiculosPorTipo,
    ] = await Promise.all([
      this.prisma.vehiculos_infraccion.count(),
      this.prisma.vehiculos_infraccion.count({
        where: { estadoNormalizacion: 'pendiente' },
      }),
      this.prisma.vehiculos_infraccion.count({
        where: { estadoNormalizacion: 'normalizado' },
      }),
      this.prisma.vehiculos_infraccion.count({
        where: { estadoNormalizacion: 'sin_coincidencia' },
      }),
      this.prisma.vehiculos_infraccion.groupBy({
        by: ['tipoIdentificacion'],
        _count: true,
        where: {},
      }),
    ]);

    return {
      total,
      porEstadoNormalizacion: {
        pendientes,
        normalizados,
        sinCoincidencia,
      },
      porTipoIdentificacion: vehiculosPorTipo.reduce((acc, item) => {
        acc[item.tipoIdentificacion] = item._count;
        return acc;
      }, {}),
    };
  }
}
