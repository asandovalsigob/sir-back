import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateDescuentoDto } from './dto/create-descuento.dto';
import { UpdateDescuentoDto } from './dto/update-descuento.dto';
import { FiltrarDescuentosDto } from './dto/filtrar-descuentos.dto';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class DescuentosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(data: CreateDescuentoDto) {
    // Generar código automáticamente
    const codigo = await this.codigoGenerator.generarCodigo('descuentos');

    // Validaciones de negocio
    if (data.tipoCalculo === 'porcentaje' && data.valor > 100) {
      throw new BadRequestException(
        'El valor del descuento porcentual no puede ser mayor a 100',
      );
    }

    if (data.valorMinimo !== undefined && data.valorMaximo !== undefined) {
      if (data.valorMinimo > data.valorMaximo) {
        throw new BadRequestException(
          'El valor mínimo no puede ser mayor al valor máximo',
        );
      }
    }

    if (data.fechaInicioVigencia && data.fechaFinVigencia) {
      if (new Date(data.fechaInicioVigencia) > new Date(data.fechaFinVigencia)) {
        throw new BadRequestException(
          'La fecha de inicio de vigencia no puede ser posterior a la fecha de fin',
        );
      }
    }

    return this.prisma.descuentos.create({
      data: {
        codigo,
        ...data,
        valor: new Decimal(data.valor),
        valorMaximo: data.valorMaximo ? new Decimal(data.valorMaximo) : null,
        valorMinimo: data.valorMinimo ? new Decimal(data.valorMinimo) : null,
        activo: data.activo ?? true,
        requiereValidacion: data.requiereValidacion ?? false,
        requiereDocumentacion: data.requiereDocumentacion ?? false,
        requiereAutorizacion: data.requiereAutorizacion ?? false,
        aplicableAutomaticamente: data.aplicableAutomaticamente ?? false,
        aplicableManualmente: data.aplicableManualmente ?? true,
        acumulableConOtros: data.acumulableConOtros ?? true,
        prioridadAplicacion: data.prioridadAplicacion ?? 1,
      },
    });
  }

  async findAll(filtros: FiltrarDescuentosDto) {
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
        if (filtros.tipoDescuento) {
          where.tipoDescuento = filtros.tipoDescuento;
        }
        if (filtros.tipoCalculo) {
          where.tipoCalculo = filtros.tipoCalculo;
        }
        if (filtros.aplicableAutomaticamente !== undefined) {
          where.aplicableAutomaticamente = filtros.aplicableAutomaticamente;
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

      const [descuentos, total] = await Promise.all([
        this.prisma.descuentos.findMany({
          where,
          orderBy: { fechaCreacion: 'desc' },
          skip,
          take,
        }),
        this.prisma.descuentos.count({ where }),
      ]);

      const totalPages = Math.ceil(total / pageSize);

      return {
        data: descuentos,
        total,
        page,
        pageSize,
        totalPages,
      };
    } catch (error) {
      console.error('Error al obtener descuentos:', error);
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener los descuentos',
      );
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del descuento debe ser un número válido mayor a 0');
      }

      const descuento = await this.prisma.descuentos.findUnique({
        where: { idDescuento: id },
        include: {
          tipo_adeudo_descuento: {
            include: {
              tipos_adeudo: {
                select: {
                  idTipoAdeudo: true,
                  codigo: true,
                  nombre: true,
                },
              },
            },
          },
          concepto_descuento: {
            include: {
              conceptos_adeudo: {
                select: {
                  idConcepto: true,
                  codigo: true,
                  nombre: true,
                },
              },
            },
          },
        },
      });

      if (!descuento) {
        throw new BadRequestException(`Descuento con ID ${id} no encontrado`);
      }

      return {
        success: true,
        message: 'Descuento obtenido exitosamente',
        data: descuento,
      };
    } catch (error) {
      console.error('Error al obtener descuento:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al obtener el descuento',
      );
    }
  }

  async update(id: number, data: UpdateDescuentoDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del descuento debe ser un número válido mayor a 0');
      }

      // Verificar que el descuento existe
      const descuentoExistente = await this.prisma.descuentos.findUnique({
        where: { idDescuento: id },
      });

      if (!descuentoExistente) {
        throw new BadRequestException(`Descuento con ID ${id} no encontrado`);
      }

      // Validaciones de negocio
      const tipoCalculo = data.tipoCalculo || descuentoExistente.tipoCalculo;
      const valor = data.valor !== undefined ? data.valor : descuentoExistente.valor;
      
      if (tipoCalculo === 'porcentaje' && Number(valor) > 100) {
        throw new BadRequestException(
          'El valor del descuento porcentual no puede ser mayor a 100',
        );
      }

      if (data.valorMinimo !== undefined && data.valorMaximo !== undefined) {
        if (data.valorMinimo > data.valorMaximo) {
          throw new BadRequestException(
            'El valor mínimo no puede ser mayor al valor máximo',
          );
        }
      }

      if (data.fechaInicioVigencia && data.fechaFinVigencia) {
        if (new Date(data.fechaInicioVigencia) > new Date(data.fechaFinVigencia)) {
          throw new BadRequestException(
            'La fecha de inicio de vigencia no puede ser posterior a la fecha de fin',
          );
        }
      }

      // Preparar datos para actualización
      const updateData: any = {
        ...data,
        fechaActualizacion: new Date(),
        fechaUltimaActualizacion: new Date(),
      };

      // Convertir a Decimal si es necesario
      if (data.valor !== undefined) {
        updateData.valor = new Decimal(data.valor);
      }
      if (data.valorMaximo !== undefined) {
        updateData.valorMaximo = data.valorMaximo ? new Decimal(data.valorMaximo) : null;
      }
      if (data.valorMinimo !== undefined) {
        updateData.valorMinimo = data.valorMinimo ? new Decimal(data.valorMinimo) : null;
      }

      // Remover campos undefined
      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      const descuentoActualizado = await this.prisma.descuentos.update({
        where: { idDescuento: id },
        data: updateData,
      });

      return {
        success: true,
        message: 'Descuento actualizado exitosamente',
        data: descuentoActualizado,
      };
    } catch (error) {
      console.error('Error al actualizar descuento:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al actualizar el descuento',
      );
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del descuento debe ser un número válido mayor a 0');
      }

      // Verificar que el descuento existe
      const descuentoExistente = await this.prisma.descuentos.findUnique({
        where: { idDescuento: id },
      });

      if (!descuentoExistente) {
        throw new BadRequestException(`Descuento con ID ${id} no encontrado`);
      }

      // Verificar que no tenga relaciones activas
      const [tiposAdeudoRelacionados, conceptosRelacionados] = await Promise.all([
        this.prisma.tipo_adeudo_descuento.count({
          where: { idDescuento: id, activo: true },
        }),
        this.prisma.concepto_descuento.count({
          where: { idDescuento: id, activo: true },
        }),
      ]);

      if (tiposAdeudoRelacionados > 0 || conceptosRelacionados > 0) {
        throw new BadRequestException(
          'No se puede eliminar el descuento porque tiene relaciones activas con tipos de adeudo o conceptos',
        );
      }

      return await this.prisma.descuentos.delete({
        where: { idDescuento: id },
      });
    } catch (error) {
      console.error('Error al eliminar descuento:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno del servidor al eliminar el descuento',
      );
    }
  }
}
