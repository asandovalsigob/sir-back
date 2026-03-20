import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateDetallePagoDto } from './dto/create-detalle-pago.dto';
import { UpdateDetallePagoDto } from './dto/update-detalle-pago.dto';
import { FiltrarDetallePagoDto } from './dto/filtrar-detalle-pago.dto';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class DetallesPagoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateDetallePagoDto) {
    // Validar que los IDs sean números positivos
    if (!data.idPago || data.idPago <= 0) {
      throw new BadRequestException('idPago debe ser un número válido mayor a 0');
    }

    if (!data.idAdeudo || data.idAdeudo <= 0) {
      throw new BadRequestException('idAdeudo debe ser un número válido mayor a 0');
    }

    if (data.idValorUma && data.idValorUma <= 0) {
      throw new BadRequestException('idValorUma debe ser un número válido mayor a 0');
    }

    if (!data.idUsuarioCreacion || data.idUsuarioCreacion <= 0) {
      throw new BadRequestException('idUsuarioCreacion debe ser un número válido mayor a 0');
    }

    // Verificar que el adeudo no esté ya asociado a otro pago (relación 1:1)
    const detalleExistente = await this.prisma.detalles_pago.findUnique({
      where: { idAdeudo: data.idAdeudo },
    });

    if (detalleExistente) {
      throw new BadRequestException(
        `El adeudo ${data.idAdeudo} ya está asociado a otro pago`,
      );
    }

    // Validar existencia de pago y adeudo
    const [pago, adeudo, valorUma] = await Promise.all([
      this.prisma.pagos.findUnique({
        where: { idPago: data.idPago },
      }),
      this.prisma.adeudos.findUnique({
        where: { idAdeudo: data.idAdeudo },
      }),
      data.idValorUma
        ? this.prisma.valores_uma.findUnique({
            where: { idValorUma: data.idValorUma },
          })
        : Promise.resolve(null),
    ]);

    if (!pago) {
      throw new BadRequestException(
        `El pago con ID ${data.idPago} no existe`,
      );
    }

    if (!adeudo) {
      throw new BadRequestException(
        `El adeudo con ID ${data.idAdeudo} no existe`,
      );
    }

    if (data.idValorUma && !valorUma) {
      throw new BadRequestException(
        `El valor UMA con ID ${data.idValorUma} no existe`,
      );
    }

    // Validar que el monto final sea correcto
    const descuentoAplicado = data.descuentoAplicado ?? 0;
    const recargoAplicado = data.recargoAplicado ?? 0;
    const montoFinalCalculado = data.montoOriginal - descuentoAplicado + recargoAplicado;
    
    if (Math.abs(montoFinalCalculado - data.montoFinal) > 0.01) {
      throw new BadRequestException(
        `El monto final no coincide. Esperado: ${montoFinalCalculado.toFixed(2)}, Recibido: ${data.montoFinal}`,
      );
    }

    return this.prisma.detalles_pago.create({
      data: {
        idPago: data.idPago,
        idAdeudo: data.idAdeudo,
        cantidad: data.cantidad ?? 1,
        montoOriginal: new Decimal(data.montoOriginal),
        descuentoAplicado: new Decimal(data.descuentoAplicado ?? 0),
        recargoAplicado: new Decimal(data.recargoAplicado ?? 0),
        montoFinal: new Decimal(data.montoFinal),
        idValorUma: data.idValorUma,
        descripcion: data.descripcion,
        idUsuarioCreacion: data.idUsuarioCreacion,
        fechaUltimaActualizacion: new Date(),
        idUsuarioUltimaActualizacion: data.idUsuarioCreacion,
      },
      include: {
        pagos: {
          select: {
            folioPago: true,
            total: true,
            estadoPago: true,
          },
        },
        adeudos: {
          select: {
            folio: true,
            idTipoAdeudo: true,
            tipos_adeudo: {
              select: {
                codigo: true,
                nombre: true,
              },
            },
          },
        },
        valores_uma: {
          select: {
            anio: true,
            valorDiario: true,
            valorMensual: true,
            valorAnual: true,
          },
        },
      },
    });
  }

  async findAll(filtros: FiltrarDetallePagoDto) {
    try {
      const where: any = {};
      let page = 1;
      let pageSize = 20;

      if (filtros) {
        if (filtros.idPago) {
          where.idPago = filtros.idPago;
        }
        if (filtros.idAdeudo) {
          where.idAdeudo = filtros.idAdeudo;
        }
        if (filtros.idValorUma) {
          where.idValorUma = filtros.idValorUma;
        }
        if (filtros.idUsuarioCreacion) {
          where.idUsuarioCreacion = filtros.idUsuarioCreacion;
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

      const [detalles, total] = await Promise.all([
        this.prisma.detalles_pago.findMany({
          where,
          orderBy: { fechaRegistro: 'desc' },
          include: {
            pagos: {
              select: {
                folioPago: true,
                fechaPago: true,
                total: true,
                estadoPago: true,
              },
            },
            adeudos: {
              select: {
                folio: true,
                idTipoAdeudo: true,
                tipos_adeudo: {
                  select: {
                    codigo: true,
                    nombre: true,
                  },
                },
              },
            },
            valores_uma: {
              select: {
                anio: true,
                valorDiario: true,
                valorMensual: true,
                valorAnual: true,
              },
            },
          },
          skip,
          take,
        }),
        this.prisma.detalles_pago.count({ where }),
      ]);

      const totalPages = Math.ceil(total / pageSize);

      return {
        data: detalles,
        total,
        page,
        pageSize,
        totalPages,
      };
    } catch (error) {
      console.error('Error al obtener detalles de pago:', error);
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener los detalles de pago',
      );
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del detalle de pago debe ser un número válido mayor a 0');
      }

      const detalle = await this.prisma.detalles_pago.findUnique({
        where: { idDetallePago: id },
        include: {
          pagos: {
            include: {
              metodos_pago: true,
              cajas: true,
              contribuyentes: true,
            },
          },
          adeudos: {
            include: {
              tipos_adeudo: true,
              adeudo_conceptos: {
                include: {
                  conceptos_adeudo: true,
                },
              },
            },
          },
          valores_uma: true,
        },
      });

      if (!detalle) {
        throw new BadRequestException(`Detalle de pago con ID ${id} no encontrado`);
      }

      return {
        success: true,
        message: 'Detalle de pago obtenido exitosamente',
        data: detalle,
      };
    } catch (error) {
      console.error('Error al obtener detalle de pago:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener el detalle de pago',
      );
    }
  }

  async update(id: number, data: UpdateDetallePagoDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del detalle de pago debe ser un número válido mayor a 0');
      }

      // Verificar que el detalle existe
      const detalleExistente = await this.prisma.detalles_pago.findUnique({
        where: { idDetallePago: id },
      });

      if (!detalleExistente) {
        throw new BadRequestException(`Detalle de pago con ID ${id} no encontrado`);
      }

      // Preparar datos para actualización
      const updateData: any = {
        fechaUltimaActualizacion: new Date(),
      };

      // Solo agregar campos que estén presentes en data
      if (data.cantidad !== undefined) {
        updateData.cantidad = data.cantidad;
      }
      if (data.montoOriginal !== undefined) {
        updateData.montoOriginal = new Decimal(data.montoOriginal);
      }
      if (data.descuentoAplicado !== undefined) {
        updateData.descuentoAplicado = new Decimal(data.descuentoAplicado);
      }
      if (data.recargoAplicado !== undefined) {
        updateData.recargoAplicado = new Decimal(data.recargoAplicado);
      }
      if (data.montoFinal !== undefined) {
        updateData.montoFinal = new Decimal(data.montoFinal);
      }
      if (data.descripcion !== undefined) {
        updateData.descripcion = data.descripcion;
      }
      if (data.idValorUma !== undefined) {
        updateData.idValorUma = data.idValorUma;
      }
      if (data.idUsuarioUltimaActualizacion !== undefined) {
        updateData.idUsuarioUltimaActualizacion = data.idUsuarioUltimaActualizacion;
      }

      const detalleActualizado = await this.prisma.detalles_pago.update({
        where: { idDetallePago: id },
        data: updateData,
        include: {
          pagos: true,
          adeudos: true,
          valores_uma: true,
        },
      });

      return {
        success: true,
        message: 'Detalle de pago actualizado exitosamente',
        data: detalleActualizado,
      };
    } catch (error) {
      console.error('Error al actualizar detalle de pago:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al actualizar el detalle de pago',
      );
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del detalle de pago debe ser un número válido mayor a 0');
      }

      const detalleExistente = await this.prisma.detalles_pago.findUnique({
        where: { idDetallePago: id },
      });

      if (!detalleExistente) {
        throw new BadRequestException(`Detalle de pago con ID ${id} no encontrado`);
      }

      return await this.prisma.detalles_pago.delete({
        where: { idDetallePago: id },
      });
    } catch (error) {
      console.error('Error al eliminar detalle de pago:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al eliminar el detalle de pago',
      );
    }
  }
}
