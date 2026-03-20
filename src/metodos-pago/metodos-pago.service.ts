import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateMetodoPagoDto } from './dto/create-metodo-pago.dto';
import { UpdateMetodoPagoDto } from './dto/update-metodo-pago.dto';
import { FiltrarMetodosPagoDto } from './dto/filtrar-metodos-pago.dto';

@Injectable()
export class MetodosPagoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(data: CreateMetodoPagoDto) {
    // Generar código automáticamente
    const codigo = await this.codigoGenerator.generarCodigo('metodos_pago');

    return this.prisma.metodos_pago.create({
      data: {
        codigo,
        ...data,
        activo: data.activo ?? true,
        requiereValidacion: data.requiereValidacion ?? false,
        requiereReferencia: data.requiereReferencia ?? false,
        procesamiento: data.procesamiento ?? 'inmediato',
      },
    });
  }

  async findAll(filtros: FiltrarMetodosPagoDto) {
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
        if (filtros.procesamiento) {
          where.procesamiento = filtros.procesamiento;
        }
        if (filtros.activo !== undefined) {
          where.activo = filtros.activo;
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

      const [metodosPago, total] = await Promise.all([
        this.prisma.metodos_pago.findMany({
          where,
          orderBy: { fechaCreacion: 'desc' },
          skip,
          take,
        }),
        this.prisma.metodos_pago.count({ where }),
      ]);

      const totalPages = Math.ceil(total / pageSize);

      return {
        data: metodosPago,
        total,
        page,
        pageSize,
        totalPages,
      };
    } catch (error) {
      console.error('Error al obtener métodos de pago:', error);
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener los métodos de pago',
      );
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del método de pago debe ser un número válido mayor a 0');
      }

      const metodoPago = await this.prisma.metodos_pago.findUnique({
        where: { idMetodoPago: id },
      });

      if (!metodoPago) {
        throw new BadRequestException(`Método de pago con ID ${id} no encontrado`);
      }

      return {
        success: true,
        message: 'Método de pago obtenido exitosamente',
        data: metodoPago,
      };
    } catch (error) {
      console.error('Error al obtener método de pago:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener el método de pago',
      );
    }
  }

  async update(id: number, data: UpdateMetodoPagoDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del método de pago debe ser un número válido mayor a 0');
      }

      // Verificar que el método de pago existe
      const metodoPagoExistente = await this.prisma.metodos_pago.findUnique({
        where: { idMetodoPago: id },
      });

      if (!metodoPagoExistente) {
        throw new BadRequestException(`Método de pago con ID ${id} no encontrado`);
      }

      // Preparar datos para actualización (sin incluir codigo)
      const updateData: any = {
        ...(data.nombre && { nombre: data.nombre }),
        ...(data.descripcion !== undefined && { descripcion: data.descripcion }),
        ...(data.requiereValidacion !== undefined && { requiereValidacion: data.requiereValidacion }),
        ...(data.requiereReferencia !== undefined && { requiereReferencia: data.requiereReferencia }),
        ...(data.procesamiento && { procesamiento: data.procesamiento }),
        ...(data.activo !== undefined && { activo: data.activo }),
        ...(data.idUsuarioUltimaActualizacion && { idUsuarioUltimaActualizacion: data.idUsuarioUltimaActualizacion }),
        fechaUltimaActualizacion: new Date(),
      };

      const metodoPagoActualizado = await this.prisma.metodos_pago.update({
        where: { idMetodoPago: id },
        data: updateData,
      });

      return {
        success: true,
        message: 'Método de pago actualizado exitosamente',
        data: metodoPagoActualizado,
      };
    } catch (error) {
      console.error('Error al actualizar método de pago:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al actualizar el método de pago',
      );
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del método de pago debe ser un número válido mayor a 0');
      }

      // Verificar que el método de pago existe
      const metodoPagoExistente = await this.prisma.metodos_pago.findUnique({
        where: { idMetodoPago: id },
      });

      if (!metodoPagoExistente) {
        throw new BadRequestException(`Método de pago con ID ${id} no encontrado`);
      }

      return await this.prisma.metodos_pago.delete({
        where: { idMetodoPago: id },
      });
    } catch (error) {
      console.error('Error al eliminar método de pago:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al eliminar el método de pago',
      );
    }
  }
}
