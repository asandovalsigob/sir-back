import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateClasificacionLicenciaDto } from './dto/create-clasificacion-licencia.dto';
import { UpdateClasificacionLicenciaDto } from './dto/update-clasificacion-licencia.dto';
import { FiltrarClasificacionLicenciaDto } from './dto/filtrar-clasificacion-licencia.dto';

@Injectable()
export class ClasificacionLicenciaService {
  constructor(private prisma: PrismaService) {}

  async create(createDto: CreateClasificacionLicenciaDto, idUsuarioCreacion: number) {
    const clasificacion = await this.prisma.clasificacion_licencia.create({
      data: {
        nombre: createDto.nombre,
        descripcion: createDto.descripcion,
        activo: createDto.activo ?? true,
        idUsuarioCreacion,
      },
    });

    return clasificacion;
  }

  async findAll(filtros?: FiltrarClasificacionLicenciaDto) {
    const where: any = {};

    if (filtros) {
      if (filtros.nombre) {
        where.nombre = { contains: filtros.nombre, mode: 'insensitive' };
      }
      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }
    }

    const clasificaciones = await this.prisma.clasificacion_licencia.findMany({
      where,
      orderBy: [{ nombre: 'asc' }],
      include: {
        _count: {
          select: {
            infractores_no_registrados: true,
          },
        },
      },
    });

    return clasificaciones;
  }

  async findOne(id: number) {
    const clasificacion = await this.prisma.clasificacion_licencia.findUnique({
      where: { idClasificacionLicencia: id },
      include: {
        _count: {
          select: {
            infractores_no_registrados: true,
          },
        },
      },
    });

    if (!clasificacion) {
      throw new NotFoundException('Clasificación de licencia no encontrada');
    }

    return clasificacion;
  }

  async update(id: number, updateDto: UpdateClasificacionLicenciaDto, idUsuarioActualizacion: number) {
    await this.findOne(id);

    const clasificacion = await this.prisma.clasificacion_licencia.update({
      where: { idClasificacionLicencia: id },
      data: {
        nombre: updateDto.nombre,
        descripcion: updateDto.descripcion,
        activo: updateDto.activo,
        fechaUltimaActualizacion: new Date(),
        idUsuarioUltimaActualizacion: idUsuarioActualizacion,
      },
    });

    return clasificacion;
  }

  async remove(id: number, idUsuarioActualizacion: number) {
    const clasificacion = await this.findOne(id);

    const countInfractores = await this.prisma.infractores_no_registrados.count({
      where: { idClasificacionLicencia: id },
    });

    if (countInfractores > 0) {
      throw new ConflictException(
        `No se puede eliminar la clasificación porque está siendo utilizada por ${countInfractores} infractores`,
      );
    }

    await this.prisma.clasificacion_licencia.update({
      where: { idClasificacionLicencia: id },
      data: {
        activo: false,
        fechaUltimaActualizacion: new Date(),
        idUsuarioUltimaActualizacion: idUsuarioActualizacion,
      },
    });

    return {
      message: 'Clasificación de licencia desactivada correctamente',
      clasificacion,
    };
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.clasificacion_licencia.count();
    const activos = await this.prisma.clasificacion_licencia.count({
      where: { activo: true },
    });
    const inactivos = total - activos;

    const masUtilizadas = await this.prisma.clasificacion_licencia.findMany({
      take: 5,
      orderBy: {
        infractores_no_registrados: {
          _count: 'desc',
        },
      },
      include: {
        _count: {
          select: {
            infractores_no_registrados: true,
          },
        },
      },
    });

    return {
      total,
      activos,
      inactivos,
      masUtilizadas,
    };
  }
}
