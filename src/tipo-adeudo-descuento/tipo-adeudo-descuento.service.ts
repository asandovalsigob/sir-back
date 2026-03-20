import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateTipoAdeudoDescuentoDto } from './dto/create-tipo-adeudo-descuento.dto';
import { UpdateTipoAdeudoDescuentoDto } from './dto/update-tipo-adeudo-descuento.dto';
import { FiltrarTipoAdeudoDescuentoDto } from './dto/filtrar-tipo-adeudo-descuento.dto';

@Injectable()
export class TipoAdeudoDescuentoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateTipoAdeudoDescuentoDto) {
    // Validar que los IDs sean válidos números positivos
    if (!data.idTipoAdeudo || data.idTipoAdeudo <= 0) {
      throw new BadRequestException('idTipoAdeudo debe ser un número válido mayor a 0');
    }

    if (!data.idDescuento || data.idDescuento <= 0) {
      throw new BadRequestException('idDescuento debe ser un número válido mayor a 0');
    }

    // Verificar que no exista la relación
    const relacionExistente = await this.prisma.tipo_adeudo_descuento.findFirst({
      where: {
        idTipoAdeudo: data.idTipoAdeudo,
        idDescuento: data.idDescuento,
      },
    });

    if (relacionExistente) {
      throw new BadRequestException(
        'Ya existe una relación entre este tipo de adeudo y descuento',
      );
    }

    // Validar existencia de tipo de adeudo y descuento
    const [tipoAdeudo, descuento] = await Promise.all([
      this.prisma.tipos_adeudo.findUnique({
        where: { idTipoAdeudo: data.idTipoAdeudo },
      }),
      this.prisma.descuentos.findUnique({
        where: { idDescuento: data.idDescuento },
      }),
    ]);

    if (!tipoAdeudo) {
      throw new BadRequestException(
        `El tipo de adeudo con ID ${data.idTipoAdeudo} no existe`,
      );
    }

    if (!descuento) {
      throw new BadRequestException(
        `El descuento con ID ${data.idDescuento} no existe`,
      );
    }

    return this.prisma.tipo_adeudo_descuento.create({
      data: {
        ...data,
        aplicaAutomaticamente: data.aplicaAutomaticamente ?? false,
        prioridadEspecifica: data.prioridadEspecifica ?? 1,
        activo: data.activo ?? true,
      },
      include: {
        tipos_adeudo: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
        descuentos: {
          select: {
            codigo: true,
            nombre: true,
            tipoDescuento: true,
            valor: true,
          },
        },
      },
    });
  }

  async findAll(filtros: FiltrarTipoAdeudoDescuentoDto) {
    try {
      const where: any = {};
      let page = 1;
      let pageSize = 20;

      if (filtros) {
        if (filtros.idTipoAdeudo) {
          where.idTipoAdeudo = filtros.idTipoAdeudo;
        }
        if (filtros.idDescuento) {
          where.idDescuento = filtros.idDescuento;
        }
        if (filtros.aplicaAutomaticamente !== undefined) {
          where.aplicaAutomaticamente = filtros.aplicaAutomaticamente;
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

      const [relaciones, total] = await Promise.all([
        this.prisma.tipo_adeudo_descuento.findMany({
          where,
          orderBy: { fechaConfiguracion: 'desc' },
          include: {
            tipos_adeudo: {
              select: {
                idTipoAdeudo: true,
                codigo: true,
                nombre: true,
                clasificacionIngreso: true,
              },
            },
            descuentos: {
              select: {
                idDescuento: true,
                codigo: true,
                nombre: true,
                tipoDescuento: true,
                tipoCalculo: true,
                valor: true,
              },
            },
          },
          skip,
          take,
        }),
        this.prisma.tipo_adeudo_descuento.count({ where }),
      ]);

      const totalPages = Math.ceil(total / pageSize);

      return {
        data: relaciones,
        total,
        page,
        pageSize,
        totalPages,
      };
    } catch (error) {
      console.error('Error al obtener relaciones tipo adeudo-descuento:', error);
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener las relaciones',
      );
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la relación debe ser un número válido mayor a 0');
      }

      const relacion = await this.prisma.tipo_adeudo_descuento.findUnique({
        where: { idTipoAdeudoDescuento: id },
        include: {
          tipos_adeudo: true,
          descuentos: true,
        },
      });

      if (!relacion) {
        throw new BadRequestException(`Relación con ID ${id} no encontrada`);
      }

      return {
        success: true,
        message: 'Relación obtenida exitosamente',
        data: relacion,
      };
    } catch (error) {
      console.error('Error al obtener relación:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener la relación',
      );
    }
  }

  async update(id: number, data: UpdateTipoAdeudoDescuentoDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la relación debe ser un número válido mayor a 0');
      }

      // Verificar que la relación existe
      const relacionExistente = await this.prisma.tipo_adeudo_descuento.findUnique({
        where: { idTipoAdeudoDescuento: id },
      });

      if (!relacionExistente) {
        throw new BadRequestException(`Relación con ID ${id} no encontrada`);
      }

      // Preparar datos para actualización
      const updateData: any = {
        ...data,
        fechaActualizacion: new Date(),
        fechaUltimaActualizacion: new Date(),
      };

      // Remover campos undefined
      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      const relacionActualizada = await this.prisma.tipo_adeudo_descuento.update({
        where: { idTipoAdeudoDescuento: id },
        data: updateData,
        include: {
          tipos_adeudo: true,
          descuentos: true,
        },
      });

      return {
        success: true,
        message: 'Relación actualizada exitosamente',
        data: relacionActualizada,
      };
    } catch (error) {
      console.error('Error al actualizar relación:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al actualizar la relación',
      );
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la relación debe ser un número válido mayor a 0');
      }

      const relacionExistente = await this.prisma.tipo_adeudo_descuento.findUnique({
        where: { idTipoAdeudoDescuento: id },
      });

      if (!relacionExistente) {
        throw new BadRequestException(`Relación con ID ${id} no encontrada`);
      }

      return await this.prisma.tipo_adeudo_descuento.delete({
        where: { idTipoAdeudoDescuento: id },
      });
    } catch (error) {
      console.error('Error al eliminar relación:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al eliminar la relación',
      );
    }
  }
}
