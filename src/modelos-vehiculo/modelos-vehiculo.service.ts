import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateModeloVehiculoDto } from './dto/create-modelo-vehiculo.dto';
import { UpdateModeloVehiculoDto } from './dto/update-modelo-vehiculo.dto';
import { FiltrarModelosVehiculoDto } from './dto/filtrar-modelos-vehiculo.dto';

@Injectable()
export class ModelosVehiculoService {
  constructor(
    private prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(createModeloVehiculoDto: CreateModeloVehiculoDto, idUsuarioCreacion: number) {
    if (!idUsuarioCreacion) {
      throw new BadRequestException('ID de usuario de creación es requerido');
    }

    // Verificar que la submarca existe
    const submarcaExistente = await this.prisma.submarcas_vehiculo.findUnique({
      where: { idSubmarca: createModeloVehiculoDto.idSubmarca },
    });

    if (!submarcaExistente) {
      throw new NotFoundException('La submarca especificada no existe');
    }

    // Generar código automáticamente
    const codigo = await this.codigoGenerator.generarCodigo('modelos_vehiculo');

    // Crear el modelo de vehículo
    const modelo = await this.prisma.modelos_vehiculo.create({
      data: {
        idSubmarca: createModeloVehiculoDto.idSubmarca,
        codigo,
        nombre: createModeloVehiculoDto.nombre,
        activo: createModeloVehiculoDto.activo ?? true,
        idUsuarioCreacion,
      },
      include: {
        submarcas_vehiculo: {
          include: {
            marcas_vehiculo: true,
          },
        },
      },
    });

    return modelo;
  }

  async findAll(filtros?: FiltrarModelosVehiculoDto) {
    const where: any = {};

    if (filtros) {
      if (filtros.idSubmarca) {
        where.idSubmarca = filtros.idSubmarca;
      }
      if (filtros.idMarca) {
        where.submarcas_vehiculo = {
          idMarca: filtros.idMarca,
        };
      }
      if (filtros.codigo) {
        where.codigo = { contains: filtros.codigo, mode: 'insensitive' };
      }
      if (filtros.nombre) {
        where.nombre = { contains: filtros.nombre, mode: 'insensitive' };
      }
      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }
    }

    const modelos = await this.prisma.modelos_vehiculo.findMany({
      where,
      orderBy: [
        { submarcas_vehiculo: { marcas_vehiculo: { nombre: 'asc' } } },
        { submarcas_vehiculo: { nombre: 'asc' } },
        { nombre: 'asc' }
      ],
      include: {
        submarcas_vehiculo: {
          include: {
            marcas_vehiculo: true,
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

    return modelos;
  }

  async findOne(id: number) {
    const modelo = await this.prisma.modelos_vehiculo.findUnique({
      where: { idModelo: id },
      include: {
        submarcas_vehiculo: {
          include: {
            marcas_vehiculo: true,
          },
        },
        vehiculos_oficiales: {
          take: 10,
          orderBy: { fechaRegistro: 'desc' },
          select: {
            idVehiculoOficial: true,
            placaVehiculo: true,
            vin: true,
            activo: true,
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

    if (!modelo) {
      throw new NotFoundException('Modelo de vehículo no encontrado');
    }

    return modelo;
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.modelos_vehiculo.count();
    const activos = await this.prisma.modelos_vehiculo.count({ where: { activo: true } });
    const inactivos = total - activos;

    // Top 10 modelos con más vehículos registrados
    const topModelosVehiculos = await this.prisma.modelos_vehiculo.findMany({
      where: { activo: true },
      take: 10,
      orderBy: {
        vehiculos_oficiales: {
          _count: 'desc',
        },
      },
      select: {
        idModelo: true,
        codigo: true,
        nombre: true,
        submarcas_vehiculo: {
          select: {
            nombre: true,
            marcas_vehiculo: {
              select: {
                nombre: true,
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

    // Estadísticas por marca
    const modelosPorMarca = await this.prisma.modelos_vehiculo.groupBy({
      by: ['idSubmarca'],
      where: { activo: true },
      _count: {
        idModelo: true,
      },
      orderBy: {
        _count: {
          idModelo: 'desc',
        },
      },
      take: 10,
    });

    // Obtener nombres de las marcas para las estadísticas
    const marcasInfo = await Promise.all(
      modelosPorMarca.map(async (item) => {
        const submarca = await this.prisma.submarcas_vehiculo.findUnique({
          where: { idSubmarca: item.idSubmarca },
          include: {
            marcas_vehiculo: true,
          },
        });
        return {
          marca: submarca?.marcas_vehiculo.nombre,
          submarca: submarca?.nombre,
          totalModelos: item._count.idModelo,
        };
      })
    );

    return {
      total,
      activos,
      inactivos,
      topModelosConMasVehiculos: topModelosVehiculos,
      modelosPorMarcaSubmarca: marcasInfo,
    };
  }

  async update(id: number, updateModeloVehiculoDto: UpdateModeloVehiculoDto, idUsuarioUltimaActualizacion: number) {
    // Verificar que el modelo existe
    const modeloExistente = await this.prisma.modelos_vehiculo.findUnique({
      where: { idModelo: id },
    });

    if (!modeloExistente) {
      throw new NotFoundException('Modelo de vehículo no encontrado');
    }

    // Si se cambia la submarca, verificar que existe
    if (updateModeloVehiculoDto.idSubmarca && updateModeloVehiculoDto.idSubmarca !== modeloExistente.idSubmarca) {
      const submarcaExistente = await this.prisma.submarcas_vehiculo.findUnique({
        where: { idSubmarca: updateModeloVehiculoDto.idSubmarca },
      });

      if (!submarcaExistente) {
        throw new NotFoundException('La submarca especificada no existe');
      }
    }

    // Preparar datos para actualización (sin código, no se permite modificar)
    const updateData: any = {
      ...(updateModeloVehiculoDto.idSubmarca && { idSubmarca: updateModeloVehiculoDto.idSubmarca }),
      ...(updateModeloVehiculoDto.nombre && { nombre: updateModeloVehiculoDto.nombre }),
      ...(updateModeloVehiculoDto.activo !== undefined && { activo: updateModeloVehiculoDto.activo }),
      idUsuarioUltimaActualizacion,
    };

    // Actualizar el modelo
    const modelo = await this.prisma.modelos_vehiculo.update({
      where: { idModelo: id },
      data: updateData,
      include: {
        submarcas_vehiculo: {
          include: {
            marcas_vehiculo: true,
          },
        },
      },
    });

    return modelo;
  }

  async remove(id: number, idUsuarioUltimaActualizacion: number) {
    const modelo = await this.prisma.modelos_vehiculo.findUnique({
      where: { idModelo: id },
      include: {
        _count: {
          select: {
            vehiculos_infraccion_normalizado: true,
            vehiculos_oficiales: true,
          },
        },
      },
    });

    if (!modelo) {
      throw new NotFoundException('Modelo de vehículo no encontrado');
    }

    // Verificar si tiene vehículos o infracciones asociadas
    const totalRelaciones = modelo._count.vehiculos_infraccion_normalizado + 
                           modelo._count.vehiculos_oficiales;

    if (totalRelaciones > 0) {
      throw new ConflictException(
        `No se puede eliminar el modelo porque tiene ${modelo._count.vehiculos_oficiales} vehículos oficiales y ${modelo._count.vehiculos_infraccion_normalizado} vehículos en infracciones registrados. Se realizará una desactivación en su lugar.`
      );
    }

    // Realizar soft delete
    const modeloEliminado = await this.prisma.modelos_vehiculo.update({
      where: { idModelo: id },
      data: { 
        activo: false,
        idUsuarioUltimaActualizacion
      },
    });

    return {
      message: 'Modelo de vehículo desactivado correctamente',
      modelo: {
        idModelo: modeloEliminado.idModelo,
        codigo: modeloEliminado.codigo,
        nombre: modeloEliminado.nombre,
        activo: modeloEliminado.activo,
      },
    };
  }

  async findBySubmarca(idSubmarca: number) {
    const submarca = await this.prisma.submarcas_vehiculo.findUnique({
      where: { idSubmarca },
      include: {
        marcas_vehiculo: true,
      },
    });

    if (!submarca) {
      throw new NotFoundException('Submarca no encontrada');
    }

    const modelos = await this.prisma.modelos_vehiculo.findMany({
      where: { 
        idSubmarca,
        activo: true,
      },
      orderBy: { nombre: 'asc' },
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
      submarca,
      modelos,
    };
  }

  async findByMarca(idMarca: number) {
    const marca = await this.prisma.marcas_vehiculo.findUnique({
      where: { idMarca },
    });

    if (!marca) {
      throw new NotFoundException('Marca no encontrada');
    }

    const modelos = await this.prisma.modelos_vehiculo.findMany({
      where: { 
        submarcas_vehiculo: {
          idMarca,
        },
        activo: true,
      },
      orderBy: [
        { submarcas_vehiculo: { nombre: 'asc' } },
        { nombre: 'asc' }
      ],
      include: {
        submarcas_vehiculo: true,
        _count: {
          select: {
            vehiculos_oficiales: true,
            vehiculos_infraccion_normalizado: true,
          },
        },
      },
    });

    return {
      marca,
      modelos,
    };
  }
}
