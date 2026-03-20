import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateCajaDto } from './dto/create-caja.dto';
import { UpdateCajaDto } from './dto/update-caja.dto';
import { FiltrarCajasDto } from './dto/filtrar-cajas.dto';

@Injectable()
export class CajasService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(data: CreateCajaDto) {
    // Generar código automáticamente
    const codigo = await this.codigoGenerator.generarCodigo('cajas');

    return this.prisma.cajas.create({
      data: {
        codigo,
        ...data,
        activa: data.activa ?? true,
        tipoVentanilla: data.tipoVentanilla ?? 'presencial',
      },
    });
  }

  async findAll(filtros: FiltrarCajasDto) {
    try {
      const where: any = {};
      let page = 1;
      let pageSize = 20;

      if (filtros) {
        if (filtros.codigo) {
          where.codigo = { contains: filtros.codigo, mode: 'insensitive' };
        }
        if (filtros.nombre) {
          where.nombre = { contains: filtros.nombre, mode: 'insensitive' };
        }
        if (filtros.tipoVentanilla) {
          where.tipoVentanilla = filtros.tipoVentanilla;
        }
        if (filtros.activa !== undefined) {
          where.activa = filtros.activa;
        }
        if (filtros.page && filtros.page > 0) {
          page = filtros.page;
        }
        if (filtros.pageSize && filtros.pageSize > 0) {
          pageSize = filtros.pageSize;
        }
      }

      const skip = (page - 1) * pageSize;
      const take = pageSize;

      const [cajas, total] = await Promise.all([
        this.prisma.cajas.findMany({
          where,
          orderBy: { fechaCreacion: 'desc' },
          skip,
          take,
        }),
        this.prisma.cajas.count({ where }),
      ]);

      const totalPages = Math.ceil(total / pageSize);

      return {
        data: cajas,
        total,
        page,
        pageSize,
        totalPages,
      };
    } catch (error) {
      console.error('Error al obtener cajas:', error);
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener las cajas',
      );
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la caja debe ser un número válido mayor a 0');
      }

      const caja = await this.prisma.cajas.findUnique({
        where: { idCaja: id },
      });

      if (!caja) {
        throw new BadRequestException(`Caja con ID ${id} no encontrada`);
      }

      return {
        success: true,
        message: 'Caja obtenida exitosamente',
        data: caja,
      };
    } catch (error) {
      console.error('Error al obtener caja:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener la caja',
      );
    }
  }

  async update(id: number, data: UpdateCajaDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la caja debe ser un número válido mayor a 0');
      }

      // Verificar que la caja existe
      const cajaExistente = await this.prisma.cajas.findUnique({
        where: { idCaja: id },
      });

      if (!cajaExistente) {
        throw new BadRequestException(`Caja con ID ${id} no encontrada`);
      }

      // Preparar datos para actualización (sin incluir codigo)
      const updateData: any = {
        ...(data.nombre && { nombre: data.nombre }),
        ...(data.ubicacion !== undefined && { ubicacion: data.ubicacion }),
        ...(data.tipoVentanilla && { tipoVentanilla: data.tipoVentanilla }),
        ...(data.activa !== undefined && { activa: data.activa }),
        ...(data.idUsuarioUltimaActualizacion && { idUsuarioUltimaActualizacion: data.idUsuarioUltimaActualizacion }),
        fechaUltimaActualizacion: new Date(),
      };

      const cajaActualizada = await this.prisma.cajas.update({
        where: { idCaja: id },
        data: updateData,
      });

      return {
        success: true,
        message: 'Caja actualizada exitosamente',
        data: cajaActualizada,
      };
    } catch (error) {
      console.error('Error al actualizar caja:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al actualizar la caja',
      );
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la caja debe ser un número válido mayor a 0');
      }

      // Verificar que la caja existe
      const cajaExistente = await this.prisma.cajas.findUnique({
        where: { idCaja: id },
      });

      if (!cajaExistente) {
        throw new BadRequestException(`Caja con ID ${id} no encontrada`);
      }

      return await this.prisma.cajas.delete({
        where: { idCaja: id },
      });
    } catch (error) {
      console.error('Error al eliminar caja:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al eliminar la caja',
      );
    }
  }
}
