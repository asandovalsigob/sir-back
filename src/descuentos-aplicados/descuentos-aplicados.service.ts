import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateDescuentoAplicadoDto } from './dto/create-descuento-aplicado.dto';
import { UpdateDescuentoAplicadoDto } from './dto/update-descuento-aplicado.dto';
import { FiltrarDescuentoAplicadoDto } from './dto/filtrar-descuento-aplicado.dto';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class DescuentosAplicadosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateDescuentoAplicadoDto) {
    // Validar que los IDs sean números positivos
    if (!data.idAdeudo || data.idAdeudo <= 0) {
      throw new BadRequestException('idAdeudo debe ser un número válido mayor a 0');
    }

    if (!data.idDescuento || data.idDescuento <= 0) {
      throw new BadRequestException('idDescuento debe ser un número válido mayor a 0');
    }

    if (data.idPago && data.idPago <= 0) {
      throw new BadRequestException('idPago debe ser un número válido mayor a 0');
    }

    if (data.idUsuarioAutorizo && data.idUsuarioAutorizo <= 0) {
      throw new BadRequestException('idUsuarioAutorizo debe ser un número válido mayor a 0');
    }

    if (!data.idUsuarioAplicacion || data.idUsuarioAplicacion <= 0) {
      throw new BadRequestException('idUsuarioAplicacion debe ser un número válido mayor a 0');
    }

    // Validar existencia de adeudo, descuento y pago (si aplica)
    const [adeudo, descuento, pago] = await Promise.all([
      this.prisma.adeudos.findUnique({
        where: { idAdeudo: data.idAdeudo },
      }),
      this.prisma.descuentos.findUnique({
        where: { idDescuento: data.idDescuento },
      }),
      data.idPago
        ? this.prisma.pagos.findUnique({
            where: { idPago: data.idPago },
          })
        : Promise.resolve(null),
    ]);

    if (!adeudo) {
      throw new BadRequestException(
        `El adeudo con ID ${data.idAdeudo} no existe`,
      );
    }

    if (!descuento) {
      throw new BadRequestException(
        `El descuento con ID ${data.idDescuento} no existe`,
      );
    }

    if (data.idPago && !pago) {
      throw new BadRequestException(
        `El pago con ID ${data.idPago} no existe`,
      );
    }

    // Validar que el descuento esté activo
    if (!descuento.activo) {
      throw new BadRequestException(
        `El descuento ${descuento.nombre} no está activo`,
      );
    }

    // Validar fechas de vigencia del descuento
    const now = new Date();
    if (descuento.fechaInicioVigencia && new Date(descuento.fechaInicioVigencia) > now) {
      throw new BadRequestException(
        `El descuento ${descuento.nombre} aún no está vigente`,
      );
    }

    if (descuento.fechaFinVigencia && new Date(descuento.fechaFinVigencia) < now) {
      throw new BadRequestException(
        `El descuento ${descuento.nombre} ya no está vigente`,
      );
    }

    // Validar cálculo del descuento
    if (data.tipoCalculo === 'porcentaje' && !data.porcentajeAplicado) {
      throw new BadRequestException(
        'Para descuento tipo porcentaje, se requiere el porcentaje aplicado',
      );
    }

    if (data.tipoCalculo === 'monto_fijo' && !data.montoFijoAplicado) {
      throw new BadRequestException(
        'Para descuento tipo monto fijo, se requiere el monto fijo aplicado',
      );
    }

    return this.prisma.descuentos_aplicados.create({
      data: {
        idAdeudo: data.idAdeudo,
        idDescuento: data.idDescuento,
        idPago: data.idPago,
        nombreDescuento: data.nombreDescuento,
        tipoDescuento: data.tipoDescuento,
        tipoCalculo: data.tipoCalculo,
        valorConfiguracion: new Decimal(data.valorConfiguracion),
        montoBaseParaDescuento: new Decimal(data.montoBaseParaDescuento),
        porcentajeAplicado: data.porcentajeAplicado ? new Decimal(data.porcentajeAplicado) : null,
        montoFijoAplicado: data.montoFijoAplicado ? new Decimal(data.montoFijoAplicado) : null,
        montoDescuentoFinal: new Decimal(data.montoDescuentoFinal),
        aplicadoAutomaticamente: data.aplicadoAutomaticamente ?? false,
        requirioAutorizacion: data.requirioAutorizacion ?? false,
        idUsuarioAutorizo: data.idUsuarioAutorizo,
        motivoAplicacion: data.motivoAplicacion,
        documentacionSoporte: data.documentacionSoporte,
        validacionesRequeridas: data.validacionesRequeridas,
        validacionesCompletadas: data.validacionesCompletadas,
        idUsuarioAplicacion: data.idUsuarioAplicacion,
        fechaUltimaActualizacion: new Date(),
        idUsuarioUltimaActualizacion: data.idUsuarioAplicacion,
      },
      include: {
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
        descuentos: {
          select: {
            codigo: true,
            nombre: true,
            tipoDescuento: true,
            tipoCalculo: true,
          },
        },
        pagos: {
          select: {
            folioPago: true,
            fechaPago: true,
            total: true,
          },
        },
      },
    });
  }

  async findAll(filtros: FiltrarDescuentoAplicadoDto) {
    try {
      const where: any = {};
      let page = 1;
      let pageSize = 20;

      if (filtros) {
        if (filtros.idAdeudo) {
          where.idAdeudo = filtros.idAdeudo;
        }
        if (filtros.idDescuento) {
          where.idDescuento = filtros.idDescuento;
        }
        if (filtros.idPago) {
          where.idPago = filtros.idPago;
        }
        if (filtros.idUsuarioAplicacion) {
          where.idUsuarioAplicacion = filtros.idUsuarioAplicacion;
        }
        if (filtros.idUsuarioAutorizo) {
          where.idUsuarioAutorizo = filtros.idUsuarioAutorizo;
        }
        if (filtros.aplicadoAutomaticamente !== undefined) {
          where.aplicadoAutomaticamente = filtros.aplicadoAutomaticamente;
        }
        if (filtros.requirioAutorizacion !== undefined) {
          where.requirioAutorizacion = filtros.requirioAutorizacion;
        }
        if (filtros.fechaInicio || filtros.fechaFin) {
          where.fechaAplicacion = {};
          if (filtros.fechaInicio) {
            where.fechaAplicacion.gte = new Date(filtros.fechaInicio);
          }
          if (filtros.fechaFin) {
            where.fechaAplicacion.lte = new Date(filtros.fechaFin);
          }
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

      const [descuentosAplicados, total] = await Promise.all([
        this.prisma.descuentos_aplicados.findMany({
          where,
          orderBy: { fechaAplicacion: 'desc' },
          include: {
            adeudos: {
              select: {
                folio: true,
                tipos_adeudo: {
                  select: {
                    codigo: true,
                    nombre: true,
                  },
                },
              },
            },
            descuentos: {
              select: {
                codigo: true,
                nombre: true,
                tipoDescuento: true,
              },
            },
            pagos: {
              select: {
                folioPago: true,
                fechaPago: true,
              },
            },
          },
          skip,
          take,
        }),
        this.prisma.descuentos_aplicados.count({ where }),
      ]);

      const totalPages = Math.ceil(total / pageSize);

      return {
        data: descuentosAplicados,
        total,
        page,
        pageSize,
        totalPages,
      };
    } catch (error) {
      console.error('Error al obtener descuentos aplicados:', error);
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener los descuentos aplicados',
      );
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del descuento aplicado debe ser un número válido mayor a 0');
      }

      const descuentoAplicado = await this.prisma.descuentos_aplicados.findUnique({
        where: { idDescuentoAplicado: id },
        include: {
          adeudos: {
            include: {
              tipos_adeudo: true,
              contribuyentes: true,
            },
          },
          descuentos: true,
          pagos: {
            include: {
              metodos_pago: true,
              cajas: true,
            },
          },
        },
      });

      if (!descuentoAplicado) {
        throw new BadRequestException(`Descuento aplicado con ID ${id} no encontrado`);
      }

      return {
        success: true,
        message: 'Descuento aplicado obtenido exitosamente',
        data: descuentoAplicado,
      };
    } catch (error) {
      console.error('Error al obtener descuento aplicado:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener el descuento aplicado',
      );
    }
  }

  async update(id: number, data: UpdateDescuentoAplicadoDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del descuento aplicado debe ser un número válido mayor a 0');
      }

      // Verificar que el descuento aplicado existe
      const descuentoExistente = await this.prisma.descuentos_aplicados.findUnique({
        where: { idDescuentoAplicado: id },
      });

      if (!descuentoExistente) {
        throw new BadRequestException(`Descuento aplicado con ID ${id} no encontrado`);
      }

      // Preparar datos para actualización
      const updateData: any = {
        fechaUltimaActualizacion: new Date(),
      };

      // Solo agregar campos que estén presentes en data
      if (data.motivoAplicacion !== undefined) {
        updateData.motivoAplicacion = data.motivoAplicacion;
      }
      if (data.documentacionSoporte !== undefined) {
        updateData.documentacionSoporte = data.documentacionSoporte;
      }
      if (data.validacionesRequeridas !== undefined) {
        updateData.validacionesRequeridas = data.validacionesRequeridas;
      }
      if (data.validacionesCompletadas !== undefined) {
        updateData.validacionesCompletadas = data.validacionesCompletadas;
      }
      if (data.idUsuarioAutorizo !== undefined) {
        updateData.idUsuarioAutorizo = data.idUsuarioAutorizo;
      }
      if (data.requirioAutorizacion !== undefined) {
        updateData.requirioAutorizacion = data.requirioAutorizacion;
      }
      if (data.idUsuarioUltimaActualizacion !== undefined) {
        updateData.idUsuarioUltimaActualizacion = data.idUsuarioUltimaActualizacion;
      }

      const descuentoActualizado = await this.prisma.descuentos_aplicados.update({
        where: { idDescuentoAplicado: id },
        data: updateData,
        include: {
          adeudos: true,
          descuentos: true,
          pagos: true,
        },
      });

      return {
        success: true,
        message: 'Descuento aplicado actualizado exitosamente',
        data: descuentoActualizado,
      };
    } catch (error) {
      console.error('Error al actualizar descuento aplicado:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al actualizar el descuento aplicado',
      );
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del descuento aplicado debe ser un número válido mayor a 0');
      }

      const descuentoExistente = await this.prisma.descuentos_aplicados.findUnique({
        where: { idDescuentoAplicado: id },
      });

      if (!descuentoExistente) {
        throw new BadRequestException(`Descuento aplicado con ID ${id} no encontrado`);
      }

      return await this.prisma.descuentos_aplicados.delete({
        where: { idDescuentoAplicado: id },
      });
    } catch (error) {
      console.error('Error al eliminar descuento aplicado:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al eliminar el descuento aplicado',
      );
    }
  }
}
