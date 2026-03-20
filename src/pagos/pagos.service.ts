import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreatePagoDto } from './dto/create-pago.dto';
import { UpdatePagoDto } from './dto/update-pago.dto';
import { FiltrarPagoDto } from './dto/filtrar-pago.dto';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class PagosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreatePagoDto) {
    // Validar que los IDs sean números positivos
    if (!data.idMetodoPago || data.idMetodoPago <= 0) {
      throw new BadRequestException('idMetodoPago debe ser un número válido mayor a 0');
    }

    if (!data.idCaja || data.idCaja <= 0) {
      throw new BadRequestException('idCaja debe ser un número válido mayor a 0');
    }

    if (data.idTerminal && data.idTerminal <= 0) {
      throw new BadRequestException('idTerminal debe ser un número válido mayor a 0');
    }

    if (!data.idContribuyente || data.idContribuyente <= 0) {
      throw new BadRequestException('idContribuyente debe ser un número válido mayor a 0');
    }

    if (data.idTipoAdeudo && data.idTipoAdeudo <= 0) {
      throw new BadRequestException('idTipoAdeudo debe ser un número válido mayor a 0');
    }

    if (!data.idUsuarioCajero || data.idUsuarioCajero <= 0) {
      throw new BadRequestException('idUsuarioCajero debe ser un número válido mayor a 0');
    }

    // Verificar que el folio no exista
    const folioExistente = await this.prisma.pagos.findUnique({
      where: { folioPago: data.folioPago },
    });

    if (folioExistente) {
      throw new BadRequestException(
        `Ya existe un pago con el folio ${data.folioPago}`,
      );
    }

    // Validar existencia de entidades relacionadas
    const [metodoPago, caja, contribuyente, terminal, tipoAdeudo] = await Promise.all([
      this.prisma.metodos_pago.findUnique({
        where: { idMetodoPago: data.idMetodoPago },
      }),
      this.prisma.cajas.findUnique({
        where: { idCaja: data.idCaja },
      }),
      this.prisma.contribuyentes.findUnique({
        where: { idContribuyente: data.idContribuyente },
      }),
      data.idTerminal
        ? this.prisma.terminales.findUnique({
            where: { idTerminal: data.idTerminal },
          })
        : Promise.resolve(null),
      data.idTipoAdeudo
        ? this.prisma.tipos_adeudo.findUnique({
            where: { idTipoAdeudo: data.idTipoAdeudo },
          })
        : Promise.resolve(null),
    ]);

    if (!metodoPago) {
      throw new BadRequestException(
        `El método de pago con ID ${data.idMetodoPago} no existe`,
      );
    }

    if (!caja) {
      throw new BadRequestException(
        `La caja con ID ${data.idCaja} no existe`,
      );
    }

    if (!contribuyente) {
      throw new BadRequestException(
        `El contribuyente con ID ${data.idContribuyente} no existe`,
      );
    }

    if (data.idTerminal && !terminal) {
      throw new BadRequestException(
        `La terminal con ID ${data.idTerminal} no existe`,
      );
    }

    if (data.idTipoAdeudo && !tipoAdeudo) {
      throw new BadRequestException(
        `El tipo de adeudo con ID ${data.idTipoAdeudo} no existe`,
      );
    }

    // Validar que el total sea correcto
    const descuentos = data.descuentos ?? 0;
    const recargos = data.recargos ?? 0;
    const totalCalculado = data.subtotal - descuentos + recargos;
    
    if (Math.abs(totalCalculado - data.total) > 0.01) {
      throw new BadRequestException(
        `El total no coincide. Esperado: ${totalCalculado.toFixed(2)}, Recibido: ${data.total}`,
      );
    }

    return this.prisma.pagos.create({
      data: {
        folioPago: data.folioPago,
        idMetodoPago: data.idMetodoPago,
        idCaja: data.idCaja,
        idTerminal: data.idTerminal,
        idContribuyente: data.idContribuyente,
        idTipoAdeudo: data.idTipoAdeudo,
        subtotal: new Decimal(data.subtotal),
        descuentos: new Decimal(data.descuentos ?? 0),
        recargos: new Decimal(data.recargos ?? 0),
        total: new Decimal(data.total),
        fechaPago: data.fechaPago ? new Date(data.fechaPago) : new Date(),
        referenciaPago: data.referenciaPago,
        claveCobro: data.claveCobro,
        detalleRespuestaPago: data.detalleRespuestaPago,
        observaciones: data.observaciones,
        idUsuarioCajero: data.idUsuarioCajero,
        estadoPago: data.estadoPago ?? 'procesado',
        fechaUltimaActualizacion: new Date(),
        idUsuarioUltimaActualizacion: data.idUsuarioCajero,
      },
      include: {
        metodos_pago: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
        cajas: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
        terminales: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
        contribuyentes: {
          select: {
            nombre: true,
            apellidoPaterno: true,
            apellidoMaterno: true,
            razonSocial: true,
            rfc: true,
          },
        },
        tipos_adeudo: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
      },
    });
  }

  async findAll(filtros: FiltrarPagoDto) {
    try {
      const where: any = {};
      let page = 1;
      let pageSize = 20;

      if (filtros) {
        if (filtros.folioPago) {
          where.folioPago = {
            contains: filtros.folioPago,
            mode: 'insensitive',
          };
        }
        if (filtros.idMetodoPago) {
          where.idMetodoPago = filtros.idMetodoPago;
        }
        if (filtros.idCaja) {
          where.idCaja = filtros.idCaja;
        }
        if (filtros.idTerminal) {
          where.idTerminal = filtros.idTerminal;
        }
        if (filtros.idContribuyente) {
          where.idContribuyente = filtros.idContribuyente;
        }
        if (filtros.idTipoAdeudo) {
          where.idTipoAdeudo = filtros.idTipoAdeudo;
        }
        if (filtros.idUsuarioCajero) {
          where.idUsuarioCajero = filtros.idUsuarioCajero;
        }
        if (filtros.estadoPago) {
          where.estadoPago = filtros.estadoPago;
        }
        if (filtros.referenciaPago) {
          where.referenciaPago = {
            contains: filtros.referenciaPago,
            mode: 'insensitive',
          };
        }
        if (filtros.claveCobro) {
          where.claveCobro = {
            contains: filtros.claveCobro,
            mode: 'insensitive',
          };
        }
        if (filtros.fechaInicio || filtros.fechaFin) {
          where.fechaPago = {};
          if (filtros.fechaInicio) {
            where.fechaPago.gte = new Date(filtros.fechaInicio);
          }
          if (filtros.fechaFin) {
            where.fechaPago.lte = new Date(filtros.fechaFin);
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

      const [pagos, total] = await Promise.all([
        this.prisma.pagos.findMany({
          where,
          orderBy: { fechaPago: 'desc' },
          include: {
            metodos_pago: {
              select: {
                codigo: true,
                nombre: true,
              },
            },
            cajas: {
              select: {
                codigo: true,
                nombre: true,
              },
            },
            terminales: {
              select: {
                codigo: true,
                nombre: true,
              },
            },
            contribuyentes: {
              select: {
                nombre: true,
                apellidoPaterno: true,
                apellidoMaterno: true,
                razonSocial: true,
                rfc: true,
              },
            },
            tipos_adeudo: {
              select: {
                codigo: true,
                nombre: true,
              },
            },
            detalles_pago: {
              select: {
                idDetallePago: true,
                cantidad: true,
                montoOriginal: true,
                descuentoAplicado: true,
                recargoAplicado: true,
                montoFinal: true,
              },
            },
          },
          skip,
          take,
        }),
        this.prisma.pagos.count({ where }),
      ]);

      const totalPages = Math.ceil(total / pageSize);

      return {
        data: pagos,
        total,
        page,
        pageSize,
        totalPages,
      };
    } catch (error) {
      console.error('Error al obtener pagos:', error);
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener los pagos',
      );
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del pago debe ser un número válido mayor a 0');
      }

      const pago = await this.prisma.pagos.findUnique({
        where: { idPago: id },
        include: {
          metodos_pago: true,
          cajas: true,
          terminales: true,
          contribuyentes: true,
          tipos_adeudo: true,
          detalles_pago: {
            include: {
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
            },
          },
          descuentos_aplicados: {
            include: {
              descuentos: true,
            },
          },
        },
      });

      if (!pago) {
        throw new BadRequestException(`Pago con ID ${id} no encontrado`);
      }

      return {
        success: true,
        message: 'Pago obtenido exitosamente',
        data: pago,
      };
    } catch (error) {
      console.error('Error al obtener pago:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener el pago',
      );
    }
  }

  async update(id: number, data: UpdatePagoDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del pago debe ser un número válido mayor a 0');
      }

      // Verificar que el pago existe
      const pagoExistente = await this.prisma.pagos.findUnique({
        where: { idPago: id },
      });

      if (!pagoExistente) {
        throw new BadRequestException(`Pago con ID ${id} no encontrado`);
      }

      // Preparar datos para actualización
      const updateData: any = {
        fechaUltimaActualizacion: new Date(),
      };

      // Solo agregar campos que estén presentes en data
      if (data.estadoPago !== undefined) {
        updateData.estadoPago = data.estadoPago;
      }
      if (data.observaciones !== undefined) {
        updateData.observaciones = data.observaciones;
      }
      if (data.referenciaPago !== undefined) {
        updateData.referenciaPago = data.referenciaPago;
      }
      if (data.claveCobro !== undefined) {
        updateData.claveCobro = data.claveCobro;
      }
      if (data.detalleRespuestaPago !== undefined) {
        updateData.detalleRespuestaPago = data.detalleRespuestaPago;
      }
      if (data.fechaCancelacion !== undefined) {
        updateData.fechaCancelacion = new Date(data.fechaCancelacion);
      }
      if (data.motivoCancelacion !== undefined) {
        updateData.motivoCancelacion = data.motivoCancelacion;
      }
      if (data.idUsuarioCancelo !== undefined) {
        updateData.idUsuarioCancelo = data.idUsuarioCancelo;
      }
      if (data.idUsuarioUltimaActualizacion !== undefined) {
        updateData.idUsuarioUltimaActualizacion = data.idUsuarioUltimaActualizacion;
      }

      const pagoActualizado = await this.prisma.pagos.update({
        where: { idPago: id },
        data: updateData,
        include: {
          metodos_pago: true,
          cajas: true,
          terminales: true,
          contribuyentes: true,
          tipos_adeudo: true,
          detalles_pago: true,
        },
      });

      return {
        success: true,
        message: 'Pago actualizado exitosamente',
        data: pagoActualizado,
      };
    } catch (error) {
      console.error('Error al actualizar pago:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al actualizar el pago',
      );
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del pago debe ser un número válido mayor a 0');
      }

      const pagoExistente = await this.prisma.pagos.findUnique({
        where: { idPago: id },
        include: {
          detalles_pago: true,
          descuentos_aplicados: true,
        },
      });

      if (!pagoExistente) {
        throw new BadRequestException(`Pago con ID ${id} no encontrado`);
      }

      // Verificar si tiene detalles o descuentos aplicados
      if (pagoExistente.detalles_pago.length > 0) {
        throw new BadRequestException(
          'No se puede eliminar un pago que tiene detalles de pago asociados',
        );
      }

      if (pagoExistente.descuentos_aplicados.length > 0) {
        throw new BadRequestException(
          'No se puede eliminar un pago que tiene descuentos aplicados',
        );
      }

      const pagoEliminado = await this.prisma.pagos.delete({
        where: { idPago: id },
      });

      return {
        success: true,
        message: 'Pago eliminado exitosamente',
        data: pagoEliminado,
      };
    } catch (error) {
      console.error('Error al eliminar pago:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al eliminar el pago',
      );
    }
  }
}
