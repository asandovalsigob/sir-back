import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateEntidadFederativaDto } from './dto/create-entidad-federativa.dto';
import { UpdateEntidadFederativaDto } from './dto/update-entidad-federativa.dto';
import { FiltrarEntidadesFederativasDto } from './dto/filtrar-entidades-federativas.dto';

@Injectable()
export class EntidadesFederativasService {
  constructor(private prisma: PrismaService) {}

  async create(createEntidadFederativaDto: CreateEntidadFederativaDto, idUsuarioCreacion: number) {
    const existingEntidad = await this.prisma.entidades_federativas.findUnique({
      where: { codigo: createEntidadFederativaDto.codigo },
    });

    if (existingEntidad) {
      throw new ConflictException('Ya existe una entidad federativa con este código');
    }

    const entidad = await this.prisma.entidades_federativas.create({
      data: {
        codigo: createEntidadFederativaDto.codigo,
        nombre: createEntidadFederativaDto.nombre,
        abreviacion: createEntidadFederativaDto.abreviacion,
        activo: createEntidadFederativaDto.activo ?? true,
        idUsuarioCreacion,
      },
    });

    return entidad;
  }

  async findAll(filtros?: FiltrarEntidadesFederativasDto) {
    const where: any = {};

    if (filtros) {
      if (filtros.codigo) {
        where.codigo = { contains: filtros.codigo, mode: 'insensitive' };
      }
      if (filtros.nombre) {
        where.nombre = { contains: filtros.nombre, mode: 'insensitive' };
      }
      if (filtros.abreviacion) {
        where.abreviacion = { contains: filtros.abreviacion, mode: 'insensitive' };
      }
      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }
    }

    const entidades = await this.prisma.entidades_federativas.findMany({
      where,
      orderBy: [
        { nombre: 'asc' }
      ],
      include: {
        _count: {
          select: {
            vehiculos_oficiales: true,
          },
        },
      },
    });

    return entidades;
  }

  async findOne(id: number) {
    const entidad = await this.prisma.entidades_federativas.findUnique({
      where: { idEntidad: id },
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
            vehiculos_oficiales: true,
          },
        },
      },
    });

    if (!entidad) {
      throw new NotFoundException('Entidad federativa no encontrada');
    }

    return entidad;
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.entidades_federativas.count();
    const activas = await this.prisma.entidades_federativas.count({ where: { activo: true } });
    const inactivas = total - activas;

    // Top 10 entidades con más vehículos registrados
    const topEntidades = await this.prisma.entidades_federativas.findMany({
      where: { activo: true },
      take: 10,
      orderBy: {
        vehiculos_oficiales: {
          _count: 'desc',
        },
      },
      select: {
        idEntidad: true,
        codigo: true,
        nombre: true,
        abreviacion: true,
        _count: {
          select: {
            vehiculos_oficiales: true,
          },
        },
      },
    });

    return {
      total,
      activas,
      inactivas,
      topEntidadesVehiculos: topEntidades,
    };
  }

  async update(id: number, updateEntidadFederativaDto: UpdateEntidadFederativaDto, idUsuarioUltimaActualizacion: number) {
    const entidadExistente = await this.prisma.entidades_federativas.findUnique({
      where: { idEntidad: id },
    });

    if (!entidadExistente) {
      throw new NotFoundException('Entidad federativa no encontrada');
    }

    if (updateEntidadFederativaDto.codigo && updateEntidadFederativaDto.codigo !== entidadExistente.codigo) {
      const existingEntidad = await this.prisma.entidades_federativas.findUnique({
        where: { codigo: updateEntidadFederativaDto.codigo },
      });

      if (existingEntidad) {
        throw new ConflictException('Ya existe una entidad federativa con este código');
      }
    }

    const updateData: any = {
      ...(updateEntidadFederativaDto.codigo && { codigo: updateEntidadFederativaDto.codigo }),
      ...(updateEntidadFederativaDto.nombre && { nombre: updateEntidadFederativaDto.nombre }),
      ...(updateEntidadFederativaDto.abreviacion !== undefined && { abreviacion: updateEntidadFederativaDto.abreviacion }),
      ...(updateEntidadFederativaDto.activo !== undefined && { activo: updateEntidadFederativaDto.activo }),
      idUsuarioUltimaActualizacion,
    };

    const entidad = await this.prisma.entidades_federativas.update({
      where: { idEntidad: id },
      data: updateData,
    });

    return entidad;
  }

  async remove(id: number, idUsuarioUltimaActualizacion: number) {
    const entidad = await this.prisma.entidades_federativas.findUnique({
      where: { idEntidad: id },
      include: {
        _count: {
          select: {
            vehiculos_oficiales: true,
          },
        },
      },
    });

    if (!entidad) {
      throw new NotFoundException('Entidad federativa no encontrada');
    }

    // Verificar si tiene vehículos asociados
    if (entidad._count.vehiculos_oficiales > 0) {
      throw new ConflictException(
        `No se puede eliminar la entidad federativa porque tiene ${entidad._count.vehiculos_oficiales} vehículos registrados. Se realizará una desactivación en su lugar.`
      );
    }

    // Realizar soft delete
    const entidadEliminada = await this.prisma.entidades_federativas.update({
      where: { idEntidad: id },
      data: {
        activo: false,
        idUsuarioUltimaActualizacion
      },
    });

    return {
      message: 'Entidad federativa desactivada correctamente',
      entidad: {
        idEntidad: entidadEliminada.idEntidad,
        codigo: entidadEliminada.codigo,
        nombre: entidadEliminada.nombre,
        activo: entidadEliminada.activo,
      },
    };
  }
}
