import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateConceptoDescuentoDto } from './dto/create-concepto-descuento.dto';
import { UpdateConceptoDescuentoDto } from './dto/update-concepto-descuento.dto';
import { FiltrarConceptoDescuentoDto } from './dto/filtrar-concepto-descuento.dto';

@Injectable()
export class ConceptoDescuentoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateConceptoDescuentoDto) {
    // Validar que los IDs sean válidos
    if (!data.idConcepto || data.idConcepto <= 0) {
      throw new BadRequestException('idConcepto debe ser un ID válido');
    }

    if (!data.idDescuento || data.idDescuento <= 0) {
      throw new BadRequestException('idDescuento debe ser un ID válido');
    }

    // Verificar que no exista la relación
    const relacionExistente = await this.prisma.concepto_descuento.findFirst({
      where: {
        idConcepto: data.idConcepto,
        idDescuento: data.idDescuento,
      },
    });

    if (relacionExistente) {
      throw new BadRequestException(
        'Ya existe una relación entre este concepto de adeudo y descuento',
      );
    }

    // Validar existencia de concepto y descuento
    const [concepto, descuento] = await Promise.all([
      this.prisma.conceptos_adeudo.findUnique({
        where: { idConcepto: data.idConcepto },
      }),
      this.prisma.descuentos.findUnique({
        where: { idDescuento: data.idDescuento },
      }),
    ]);

    if (!concepto) {
      throw new BadRequestException(
        `El concepto de adeudo con ID ${data.idConcepto} no existe`,
      );
    }

    if (!descuento) {
      throw new BadRequestException(
        `El descuento con ID ${data.idDescuento} no existe`,
      );
    }

    return this.prisma.concepto_descuento.create({
      data: {
        ...data,
        aplicaAutomaticamente: data.aplicaAutomaticamente ?? false,
        prioridadEspecifica: data.prioridadEspecifica ?? 1,
        activo: data.activo ?? true,
      },
      include: {
        conceptos_adeudo: {
          select: {
            codigo: true,
            nombre: true,
            tipoCalculo: true,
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

  async findAll(filtros: FiltrarConceptoDescuentoDto) {
    try {
      const where: any = {};
      let page = 1;
      let pageSize = 20;

      if (filtros) {
        if (filtros.idConcepto) {
          where.idConcepto = filtros.idConcepto;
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
        this.prisma.concepto_descuento.findMany({
          where,
          orderBy: { fechaConfiguracion: 'desc' },
          include: {
            conceptos_adeudo: {
              select: {
                idConcepto: true,
                codigo: true,
                nombre: true,
                tipoCalculo: true,
                montoFijo: true,
                porcentaje: true,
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
        this.prisma.concepto_descuento.count({ where }),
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
      console.error('Error al obtener relaciones concepto-descuento:', error);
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

      const relacion = await this.prisma.concepto_descuento.findUnique({
        where: { idConceptoDescuento: id },
        include: {
          conceptos_adeudo: true,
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

  async update(id: number, data: UpdateConceptoDescuentoDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la relación debe ser un número válido mayor a 0');
      }

      // Verificar que la relación existe
      const relacionExistente = await this.prisma.concepto_descuento.findUnique({
        where: { idConceptoDescuento: id },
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

      const relacionActualizada = await this.prisma.concepto_descuento.update({
        where: { idConceptoDescuento: id },
        data: updateData,
        include: {
          conceptos_adeudo: true,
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

      const relacionExistente = await this.prisma.concepto_descuento.findUnique({
        where: { idConceptoDescuento: id },
      });

      if (!relacionExistente) {
        throw new BadRequestException(`Relación con ID ${id} no encontrada`);
      }

      return await this.prisma.concepto_descuento.delete({
        where: { idConceptoDescuento: id },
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
