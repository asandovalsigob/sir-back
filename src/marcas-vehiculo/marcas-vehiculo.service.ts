import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateMarcaVehiculoDto } from './dto/create-marca-vehiculo.dto';
import { UpdateMarcaVehiculoDto } from './dto/update-marca-vehiculo.dto';
import { FiltrarMarcasVehiculoDto } from './dto/filtrar-marcas-vehiculo.dto';

@Injectable()
export class MarcasVehiculoService {
  constructor(
    private prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) { }

  async create(createMarcaVehiculoDto: CreateMarcaVehiculoDto, idUsuarioCreacion: number) {
    if (!idUsuarioCreacion) {
      throw new BadRequestException('ID de usuario de creación es requerido');
    }

    // Generar código automáticamente
    const codigo = await this.codigoGenerator.generarCodigo('marcas_vehiculo');

    // Crear la marca de vehículo
    const marca = await this.prisma.marcas_vehiculo.create({
      data: {
        codigo,
        nombre: createMarcaVehiculoDto.nombre,
        activo: createMarcaVehiculoDto.activo ?? true,
        idUsuarioCreacion,
      },
    });

    return marca;
  }

  async findAll(filtros?: FiltrarMarcasVehiculoDto) {
    const where: any = {};

    if (filtros) {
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

    const marcas = await this.prisma.marcas_vehiculo.findMany({
      where,
      orderBy: [
        { nombre: 'asc' }
      ],
      include: {
        _count: {
          select: {
            submarcas_vehiculo: true,
            vehiculos_infraccion_normalizada: true,
            vehiculos_oficiales: true,
          },
        },
      },
    });

    return marcas;
  }

  async findOne(id: number) {
    const marca = await this.prisma.marcas_vehiculo.findUnique({
      where: { idMarca: id },
      include: {
        submarcas_vehiculo: {
          take: 10,
          orderBy: { nombre: 'asc' },
          select: {
            idSubmarca: true,
            codigo: true,
            nombre: true,
            activo: true,
            _count: {
              select: {
                modelos_vehiculo: true,
                vehiculos_infraccion_normalizada: true,
                vehiculos_oficiales: true,
              },
            },
          },
        },
        _count: {
          select: {
            submarcas_vehiculo: true,
            vehiculos_infraccion_normalizada: true,
            vehiculos_oficiales: true,
          },
        },
      },
    });

    if (!marca) {
      throw new NotFoundException('Marca de vehículo no encontrada');
    }

    return marca;
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.marcas_vehiculo.count();
    const activas = await this.prisma.marcas_vehiculo.count({ where: { activo: true } });
    const inactivas = total - activas;

    // Top 10 marcas con más vehículos registrados
    const topMarcasVehiculos = await this.prisma.marcas_vehiculo.findMany({
      where: { activo: true },
      take: 10,
      orderBy: {
        vehiculos_oficiales: {
          _count: 'desc',
        },
      },
      select: {
        idMarca: true,
        codigo: true,
        nombre: true,
        _count: {
          select: {
            submarcas_vehiculo: true,
            vehiculos_infraccion_normalizada: true,
            vehiculos_oficiales: true,
          },
        },
      },
    });

    // Top 10 marcas con más submarcas
    const topMarcasSubmarcas = await this.prisma.marcas_vehiculo.findMany({
      where: { activo: true },
      take: 10,
      orderBy: {
        submarcas_vehiculo: {
          _count: 'desc',
        },
      },
      select: {
        idMarca: true,
        codigo: true,
        nombre: true,
        _count: {
          select: {
            submarcas_vehiculo: true,
          },
        },
      },
    });

    return {
      total,
      activas,
      inactivas,
      topMarcasConMasVehiculos: topMarcasVehiculos,
      topMarcasConMasSubmarcas: topMarcasSubmarcas,
    };
  }

  async update(id: number, updateMarcaVehiculoDto: UpdateMarcaVehiculoDto, idUsuarioUltimaActualizacion: number) {
    // Verificar que la marca existe
    const marcaExistente = await this.prisma.marcas_vehiculo.findUnique({
      where: { idMarca: id },
    });

    if (!marcaExistente) {
      throw new NotFoundException('Marca de vehículo no encontrada');
    }

    // Preparar datos para actualización (sin código, no se permite modificar)
    const updateData: any = {
      ...(updateMarcaVehiculoDto.nombre && { nombre: updateMarcaVehiculoDto.nombre }),
      ...(updateMarcaVehiculoDto.activo !== undefined && { activo: updateMarcaVehiculoDto.activo }),
      idUsuarioUltimaActualizacion,
    };

    // Actualizar la marca
    const marca = await this.prisma.marcas_vehiculo.update({
      where: { idMarca: id },
      data: updateData,
    });

    return marca;
  }

  async remove(id: number, idUsuarioUltimaActualizacion: number) {
    const marca = await this.prisma.marcas_vehiculo.findUnique({
      where: { idMarca: id },
      include: {
        _count: {
          select: {
            submarcas_vehiculo: true,
            vehiculos_infraccion_normalizada: true,
            vehiculos_oficiales: true,
          },
        },
      },
    });

    if (!marca) {
      throw new NotFoundException('Marca de vehículo no encontrada');
    }

    // Verificar si tiene submarcas, vehículos o infracciones asociadas
    const totalRelaciones = marca._count.submarcas_vehiculo +
      marca._count.vehiculos_infraccion_normalizada +
      marca._count.vehiculos_oficiales;

    if (totalRelaciones > 0) {
      throw new ConflictException(
        `No se puede eliminar la marca porque tiene ${marca._count.submarcas_vehiculo} submarcas, ${marca._count.vehiculos_oficiales} vehículos oficiales y ${marca._count.vehiculos_infraccion_normalizada} vehículos en infracciones registrados. Se realizará una desactivación en su lugar.`
      );
    }

    // Realizar soft delete
    const marcaEliminada = await this.prisma.marcas_vehiculo.update({
      where: { idMarca: id },
      data: {
        activo: false,
        idUsuarioUltimaActualizacion
      },
    });

    return {
      message: 'Marca de vehículo desactivada correctamente',
      marca: {
        idMarca: marcaEliminada.idMarca,
        codigo: marcaEliminada.codigo,
        nombre: marcaEliminada.nombre,
        activo: marcaEliminada.activo,
      },
    };
  }
}
