import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateColorVehiculoDto } from './dto/create-color-vehiculo.dto';
import { UpdateColorVehiculoDto } from './dto/update-color-vehiculo.dto';
import { FiltrarColoresVehiculoDto } from './dto/filtrar-colores-vehiculo.dto';

@Injectable()
export class ColoresVehiculoService {
  constructor(
    private prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(createColorVehiculoDto: CreateColorVehiculoDto, idUsuarioCreacion: number) {
    const codigo = await this.codigoGenerator.generarCodigo('colores_vehiculo');

    const color = await this.prisma.colores_vehiculo.create({
      data: {
        codigo,
        nombre: createColorVehiculoDto.nombre,
        codigoHex: createColorVehiculoDto.codigoHex,
        activo: createColorVehiculoDto.activo ?? true,
        idUsuarioCreacion,
      },
    });

    return color;
  }

  async findAll(filtros?: FiltrarColoresVehiculoDto) {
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

    const colores = await this.prisma.colores_vehiculo.findMany({
      where,
      orderBy: [
        { nombre: 'asc' }
      ],
      include: {
        _count: {
          select: {
            vehiculos_oficiales: true,
            vehiculos_infraccion_normalizado: true,
          },
        },
      },
    });

    return colores;
  }

  async findOne(id: number) {
    const color = await this.prisma.colores_vehiculo.findUnique({
      where: { idColor: id },
      include: {
        vehiculos_oficiales: {
          take: 10,
          orderBy: { fechaRegistro: 'desc' },
          select: {
            idVehiculoOficial: true,
            placaVehiculo: true,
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
          },
        },
        _count: {
          select: {
            vehiculos_oficiales: true,
            vehiculos_infraccion_normalizado: true,
          },
        },
      },
    });

    if (!color) {
      throw new NotFoundException('Color no encontrado');
    }

    return color;
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.colores_vehiculo.count();
    const activos = await this.prisma.colores_vehiculo.count({ where: { activo: true } });
    const inactivos = total - activos;

    // Top 10 colores más utilizados en vehículos oficiales
    const topColoresOficiales = await this.prisma.colores_vehiculo.findMany({
      where: { activo: true },
      take: 10,
      orderBy: {
        vehiculos_oficiales: {
          _count: 'desc',
        },
      },
      select: {
        idColor: true,
        codigo: true,
        nombre: true,
        codigoHex: true,
        _count: {
          select: {
            vehiculos_oficiales: true,
            vehiculos_infraccion_normalizado: true,
          },
        },
      },
    });

    return {
      total,
      activos,
      inactivos,
      topColoresOficiales,
    };
  }

  async update(id: number, updateColorVehiculoDto: UpdateColorVehiculoDto, idUsuarioUltimaActualizacion: number) {
    const colorExistente = await this.prisma.colores_vehiculo.findUnique({
      where: { idColor: id },
    });

    if (!colorExistente) {
      throw new NotFoundException('Color no encontrado');
    }

    const updateData: any = {
      ...(updateColorVehiculoDto.nombre && { nombre: updateColorVehiculoDto.nombre }),
      ...(updateColorVehiculoDto.codigoHex !== undefined && { codigoHex: updateColorVehiculoDto.codigoHex }),
      ...(updateColorVehiculoDto.activo !== undefined && { activo: updateColorVehiculoDto.activo }),
      idUsuarioUltimaActualizacion,
    };

    const color = await this.prisma.colores_vehiculo.update({
      where: { idColor: id },
      data: updateData,
    });

    return color;
  }

  async remove(id: number, idUsuarioUltimaActualizacion: number) {
    const color = await this.prisma.colores_vehiculo.findUnique({
      where: { idColor: id },
      include: {
        _count: {
          select: {
            vehiculos_oficiales: true,
            vehiculos_infraccion_normalizado: true,
          },
        },
      },
    });

    if (!color) {
      throw new NotFoundException('Color no encontrado');
    }

    // Verificar si tiene vehículos asociados
    const totalVehiculos = color._count.vehiculos_oficiales + color._count.vehiculos_infraccion_normalizado;

    if (totalVehiculos > 0) {
      throw new ConflictException(
        `No se puede eliminar el color porque tiene ${totalVehiculos} vehículos asociados. Se realizará una desactivación en su lugar.`
      );
    }

    // Realizar soft delete
    const colorEliminado = await this.prisma.colores_vehiculo.update({
      where: { idColor: id },
      data: {
        activo: false,
        idUsuarioUltimaActualizacion
      },
    });

    return {
      message: 'Color desactivado correctamente',
      color: {
        idColor: colorEliminado.idColor,
        codigo: colorEliminado.codigo,
        nombre: colorEliminado.nombre,
        activo: colorEliminado.activo,
      },
    };
  }
}
