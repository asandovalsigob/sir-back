import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateConceptoAdeudoDto } from './dto/create-concepto-adeudo.dto';
import { UpdateConceptoAdeudoDto } from './dto/update-concepto-adeudo.dto';
import { FiltrarConceptosAdeudoDto } from './dto/filtrar-conceptos-adeudo.dto';
import {
  CalcularMontoInputDto,
  CalcularMontoOutputDto,
  ConceptoCalculadoDto,
  DescuentoAplicadoDetalleDto,
} from './dto/calcular-monto.dto';

@Injectable()
export class ConceptosAdeudoService {
  constructor(
    private prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(createConceptoAdeudoDto: CreateConceptoAdeudoDto, idUsuarioCreacion: number) {
    // Validar formato y rango de campos decimales según el schema.prisma
    // porcentaje: Decimal(5,4) => -9.9999 a 9.9999
    if (createConceptoAdeudoDto.porcentaje !== undefined && createConceptoAdeudoDto.porcentaje !== null) {
      if (typeof createConceptoAdeudoDto.porcentaje !== 'number' || createConceptoAdeudoDto.porcentaje < -9.9999 || createConceptoAdeudoDto.porcentaje > 9.9999) {
        throw new BadRequestException('El valor de porcentaje es inválido. Debe ser un número entre -9.9999 y 9.9999, con hasta 4 decimales.');
      }
    }
    // umaMinimo y umaMaximo: Decimal(8,2) => -999999.99 a 999999.99
    if (createConceptoAdeudoDto.umaMinimo !== undefined && createConceptoAdeudoDto.umaMinimo !== null) {
      if (typeof createConceptoAdeudoDto.umaMinimo !== 'number' || createConceptoAdeudoDto.umaMinimo < -999999.99 || createConceptoAdeudoDto.umaMinimo > 999999.99) {
        throw new BadRequestException('El valor de umaMinimo es inválido. Debe ser un número entre -999999.99 y 999999.99, con hasta 2 decimales.');
      }
    }
    if (createConceptoAdeudoDto.umaMaximo !== undefined && createConceptoAdeudoDto.umaMaximo !== null) {
      if (typeof createConceptoAdeudoDto.umaMaximo !== 'number' || createConceptoAdeudoDto.umaMaximo < -999999.99 || createConceptoAdeudoDto.umaMaximo > 999999.99) {
        throw new BadRequestException('El valor de umaMaximo es inválido. Debe ser un número entre -999999.99 y 999999.99, con hasta 2 decimales.');
      }
    }
    // montoFijo: Decimal(10,2) => -9999999999.99 a 9999999999.99
    if (createConceptoAdeudoDto.montoFijo !== undefined && createConceptoAdeudoDto.montoFijo !== null) {
      if (typeof createConceptoAdeudoDto.montoFijo !== 'number' || createConceptoAdeudoDto.montoFijo < -9999999999.99 || createConceptoAdeudoDto.montoFijo > 9999999999.99) {
        throw new BadRequestException('El valor de montoFijo es inválido. Debe ser un número entre -9999999999.99 y 9999999999.99, con hasta 2 decimales.');
      }
    }
    
    if (!idUsuarioCreacion) {
      throw new BadRequestException('ID de usuario de creación es requerido');
    }

    await this.validarRelaciones(createConceptoAdeudoDto);

    this.validarTipoCalculo(createConceptoAdeudoDto);

    const codigo = await this.codigoGenerator.generarCodigo('conceptos_adeudo');

    const concepto = await this.prisma.conceptos_adeudo.create({
      data: {
        ...createConceptoAdeudoDto,
        codigo,
        idUsuarioCreacion,
      },
      include: {
        tipos_adeudo: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
        ley_ingresos: {
          select: {
            anioVigencia: true,
            numeroLey: true,
          },
        },
        articulos_ley_ingresos: {
          select: {
            numeroArticulo: true,
            fraccion: true,
            titulo: true,
          },
        },
        fundamentos_legales: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
        valores_uma: {
          select: {
            anio: true,
            valorDiario: true,
          },
        },
      },
    });

    return concepto;
  }

  async findAll(filtros?: FiltrarConceptosAdeudoDto) {
    const where: any = {};

    if (filtros) {
      if (filtros.codigo) {
        where.codigo = {
          contains: filtros.codigo,
          mode: 'insensitive',
        };
      }

      if (filtros.nombre) {
        where.nombre = {
          contains: filtros.nombre,
          mode: 'insensitive',
        };
      }

      if (filtros.idTipoAdeudo) {
        where.idTipoAdeudo = filtros.idTipoAdeudo;
      }

      if (filtros.idLeyIngresos) {
        where.idLeyIngresos = filtros.idLeyIngresos;
      }

      if (filtros.periodoVigencia) {
        where.periodoVigencia = filtros.periodoVigencia;
      }

      if (filtros.tipoCalculo) {
        where.tipoCalculo = filtros.tipoCalculo;
      }

      if (filtros.idFundamentoLegal) {
        where.idFundamentoLegal = filtros.idFundamentoLegal;
      }

      if (filtros.vigente !== undefined) {
        where.vigente = filtros.vigente;
      }

      // Filtros por rangos de montos
      if (filtros.montoMinimo || filtros.montoMaximo) {
        where.montoFijo = {};
        if (filtros.montoMinimo) {
          where.montoFijo.gte = filtros.montoMinimo;
        }
        if (filtros.montoMaximo) {
          where.montoFijo.lte = filtros.montoMaximo;
        }
      }

      // Filtros por rangos de UMA
      if (filtros.umaMinimo || filtros.umaMaximo) {
        where.OR = [
          {
            umaMinimo: {
              ...(filtros.umaMinimo && { gte: filtros.umaMinimo }),
              ...(filtros.umaMaximo && { lte: filtros.umaMaximo }),
            },
          },
          {
            umaMaximo: {
              ...(filtros.umaMinimo && { gte: filtros.umaMinimo }),
              ...(filtros.umaMaximo && { lte: filtros.umaMaximo }),
            },
          },
        ];
      }

      if (filtros.unidadMedida) {
        where.unidadMedida = {
          contains: filtros.unidadMedida,
          mode: 'insensitive',
        };
      }
    }

    const conceptos = await this.prisma.conceptos_adeudo.findMany({
      where,
      include: {
        tipos_adeudo: {
          select: {
            codigo: true,
            nombre: true,
            clasificacionIngreso: true,
          },
        },
        ley_ingresos: {
          select: {
            anioVigencia: true,
            numeroLey: true,
            esVigente: true,
          },
        },
        articulos_ley_ingresos: {
          select: {
            numeroArticulo: true,
            fraccion: true,
            titulo: true,
          },
        },
        fundamentos_legales: {
          select: {
            codigo: true,
            nombre: true,
            tipoFundamento: true,
          },
        },
        valores_uma: {
          select: {
            anio: true,
            valorDiario: true,
            esVigente: true,
          },
        },
        _count: {
          select: {
            adeudo_conceptos: true,
            infraccion_conceptos: true,
            concepto_descuento: true,
            configuracion_reincidencias: true,
          },
        },
      },
      orderBy: [
        { periodoVigencia: 'desc' },
        { codigo: 'asc' },
      ],
    });

    return conceptos;
  }

  async findOne(id: number) {
    const concepto = await this.prisma.conceptos_adeudo.findUnique({
      where: { idConcepto: id },
      include: {
        tipos_adeudo: {
          select: {
            codigo: true,
            nombre: true,
            descripcion: true,
            clasificacionIngreso: true,
            permiteDescuentos: true,
            permiteReincidencia: true,
            generaRecargos: true,
          },
        },
        ley_ingresos: {
          select: {
            anioVigencia: true,
            numeroLey: true,
            fechaAprobacion: true,
            fechaInicioVigencia: true,
            fechaFinVigencia: true,
            esVigente: true,
          },
        },
        articulos_ley_ingresos: {
          select: {
            numeroArticulo: true,
            fraccion: true,
            inciso: true,
            parrafo: true,
            titulo: true,
            textoCompleto: true,
          },
        },
        fundamentos_legales: {
          select: {
            codigo: true,
            nombre: true,
            descripcion: true,
            articuloCompleto: true,
            tipoFundamento: true,
          },
        },
        valores_uma: {
          select: {
            anio: true,
            valorDiario: true,
            valorMensual: true,
            valorAnual: true,
            esVigente: true,
          },
        },
        adeudo_conceptos: {
          take: 10,
          orderBy: { fechaAplicacion: 'desc' },
          select: {
            idAdeudoConcepto: true,
            montoCalculado: true,
            fechaAplicacion: true,
            adeudos: {
              select: {
                folio: true,
                fechaGeneracion: true,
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
          },
        },
        _count: {
          select: {
            adeudo_conceptos: true,
            infraccion_conceptos: true,
            concepto_descuento: true,
            configuracion_reincidencias: true,
          },
        },
      },
    });

    if (!concepto) {
      throw new NotFoundException('Concepto de adeudo no encontrado');
    }

    return concepto;
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.conceptos_adeudo.count();
    const vigentes = await this.prisma.conceptos_adeudo.count({ where: { vigente: true } });
    const noVigentes = total - vigentes;

    // Estadísticas por tipo de cálculo
    const porTipoCalculo = await this.prisma.conceptos_adeudo.groupBy({
      by: ['tipoCalculo'],
      _count: {
        idConcepto: true,
      },
      where: { vigente: true },
      orderBy: {
        _count: {
          idConcepto: 'desc',
        },
      },
    });

    // Estadísticas por período de vigencia
    const porPeriodoVigencia = await this.prisma.conceptos_adeudo.groupBy({
      by: ['periodoVigencia'],
      _count: {
        idConcepto: true,
      },
      where: { vigente: true },
      orderBy: {
        periodoVigencia: 'desc',
      },
    });

    // Estadísticas por tipo de adeudo
    const porTipoAdeudo = await this.prisma.conceptos_adeudo.findMany({
      where: { vigente: true },
      select: {
        tipos_adeudo: {
          select: {
            codigo: true,
            nombre: true,
            clasificacionIngreso: true,
          },
        },
      },
    });

    const tiposAdeudoStats = porTipoAdeudo.reduce((acc, concepto) => {
      const tipo = concepto.tipos_adeudo;
      const key = tipo.codigo;
      
      if (!acc[key]) {
        acc[key] = {
          codigo: tipo.codigo,
          nombre: tipo.nombre,
          clasificacionIngreso: tipo.clasificacionIngreso,
          conceptos: 0,
        };
      }
      
      acc[key].conceptos++;
      return acc;
    }, {} as Record<string, any>);

    // Conceptos más utilizados (con más adeudos)
    const masUtilizados = await this.prisma.conceptos_adeudo.findMany({
      where: { vigente: true },
      take: 10,
      orderBy: {
        adeudo_conceptos: {
          _count: 'desc',
        },
      },
      select: {
        idConcepto: true,
        codigo: true,
        nombre: true,
        tipoCalculo: true,
        _count: {
          select: {
            adeudo_conceptos: true,
            infraccion_conceptos: true,
          },
        },
      },
    });

    // Rangos de montos
    const rangoMontos = await this.prisma.conceptos_adeudo.aggregate({
      where: { 
        vigente: true,
        montoFijo: { not: null },
      },
      _min: { montoFijo: true },
      _max: { montoFijo: true },
      _avg: { montoFijo: true },
    });

    return {
      total,
      vigentes,
      noVigentes,
      porTipoCalculo: porTipoCalculo.map(item => ({
        tipoCalculo: item.tipoCalculo,
        cantidad: item._count.idConcepto,
      })),
      porPeriodoVigencia: porPeriodoVigencia.map(item => ({
        periodo: item.periodoVigencia,
        cantidad: item._count.idConcepto,
      })),
      porTipoAdeudo: Object.values(tiposAdeudoStats),
      conceptosMasUtilizados: masUtilizados,
      rangoMontos: {
        minimo: rangoMontos._min.montoFijo,
        maximo: rangoMontos._max.montoFijo,
        promedio: rangoMontos._avg.montoFijo,
      },
    };
  }

  async update(id: number, updateConceptoAdeudoDto: UpdateConceptoAdeudoDto, idUsuarioUltimaActualizacion: number) {
    // Validar formato y rango de campos decimales según el schema.prisma
    // porcentaje: Decimal(5,4) => -9.9999 a 9.9999
    if (updateConceptoAdeudoDto.porcentaje !== undefined && updateConceptoAdeudoDto.porcentaje !== null) {
      if (typeof updateConceptoAdeudoDto.porcentaje !== 'number' || updateConceptoAdeudoDto.porcentaje < -9.9999 || updateConceptoAdeudoDto.porcentaje > 9.9999) {
        throw new BadRequestException('El valor de porcentaje es inválido. Debe ser un número entre -9.9999 y 9.9999, con hasta 4 decimales.');
      }
    }
    // umaMinimo y umaMaximo: Decimal(8,2) => -999999.99 a 999999.99
    if (updateConceptoAdeudoDto.umaMinimo !== undefined && updateConceptoAdeudoDto.umaMinimo !== null) {
      if (typeof updateConceptoAdeudoDto.umaMinimo !== 'number' || updateConceptoAdeudoDto.umaMinimo < -999999.99 || updateConceptoAdeudoDto.umaMinimo > 999999.99) {
        throw new BadRequestException('El valor de umaMinimo es inválido. Debe ser un número entre -999999.99 y 999999.99, con hasta 2 decimales.');
      }
    }
    if (updateConceptoAdeudoDto.umaMaximo !== undefined && updateConceptoAdeudoDto.umaMaximo !== null) {
      if (typeof updateConceptoAdeudoDto.umaMaximo !== 'number' || updateConceptoAdeudoDto.umaMaximo < -999999.99 || updateConceptoAdeudoDto.umaMaximo > 999999.99) {
        throw new BadRequestException('El valor de umaMaximo es inválido. Debe ser un número entre -999999.99 y 999999.99, con hasta 2 decimales.');
      }
    }
    // montoFijo: Decimal(10,2) => -9999999999.99 a 9999999999.99
    if (updateConceptoAdeudoDto.montoFijo !== undefined && updateConceptoAdeudoDto.montoFijo !== null) {
      if (typeof updateConceptoAdeudoDto.montoFijo !== 'number' || updateConceptoAdeudoDto.montoFijo < -9999999999.99 || updateConceptoAdeudoDto.montoFijo > 9999999999.99) {
        throw new BadRequestException('El valor de montoFijo es inválido. Debe ser un número entre -9999999999.99 y 9999999999.99, con hasta 2 decimales.');
      }
    }
    // Verificar que el concepto existe
    const conceptoExistente = await this.prisma.conceptos_adeudo.findUnique({
      where: { idConcepto: id },
    });

    if (!conceptoExistente) {
      throw new NotFoundException('Concepto de adeudo no encontrado');
    }

    // Validar relaciones si se están actualizando
    if (updateConceptoAdeudoDto.idTipoAdeudo || 
        updateConceptoAdeudoDto.idLeyIngresos || 
        updateConceptoAdeudoDto.idArticuloLey || 
        updateConceptoAdeudoDto.idFundamentoLegal ||
        updateConceptoAdeudoDto.idValorUma) {
      await this.validarRelaciones(updateConceptoAdeudoDto);
    }

    // Validar tipo de cálculo si se está actualizando
    if (updateConceptoAdeudoDto.tipoCalculo) {
      this.validarTipoCalculo(updateConceptoAdeudoDto);
    }

    // Actualizar el concepto
    const concepto = await this.prisma.conceptos_adeudo.update({
      where: { idConcepto: id },
      data: {
        ...updateConceptoAdeudoDto,
        idUsuarioUltimaActualizacion,
      },
      include: {
        tipos_adeudo: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
        ley_ingresos: {
          select: {
            anioVigencia: true,
            numeroLey: true,
          },
        },
        articulos_ley_ingresos: {
          select: {
            numeroArticulo: true,
            fraccion: true,
            titulo: true,
          },
        },
        fundamentos_legales: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
      },
    });

    return concepto;
  }

  async remove(id: number, idUsuarioUltimaActualizacion: number) {
    const concepto = await this.prisma.conceptos_adeudo.findUnique({
      where: { idConcepto: id },
      include: {
        _count: {
          select: {
            adeudo_conceptos: true,
            infraccion_conceptos: true,
            concepto_descuento: true,
            configuracion_reincidencias: true,
          },
        },
      },
    });

    if (!concepto) {
      throw new NotFoundException('Concepto de adeudo no encontrado');
    }

    // Verificar si tiene relaciones que impidan la eliminación
    const totalRelaciones = concepto._count.adeudo_conceptos + 
                           concepto._count.infraccion_conceptos + 
                           concepto._count.concepto_descuento + 
                           concepto._count.configuracion_reincidencias;

    if (totalRelaciones > 0) {
      throw new ConflictException(
        `No se puede eliminar el concepto "${concepto.codigo}" porque tiene ${concepto._count.adeudo_conceptos} adeudos, ${concepto._count.infraccion_conceptos} infracciones, ${concepto._count.concepto_descuento} descuentos y ${concepto._count.configuracion_reincidencias} reincidencias asociadas. Se realizará una desactivación en su lugar.`
      );
    }

    // Realizar soft delete
    const conceptoEliminado = await this.prisma.conceptos_adeudo.update({
      where: { idConcepto: id },
      data: { 
        vigente: false,
        idUsuarioUltimaActualizacion
      },
    });

    return {
      message: 'Concepto de adeudo desactivado correctamente',
      concepto: {
        idConcepto: conceptoEliminado.idConcepto,
        codigo: conceptoEliminado.codigo,
        nombre: conceptoEliminado.nombre,
        vigente: conceptoEliminado.vigente,
      },
    };
  }

  // Métodos de validación privados
  private async validarRelaciones(dto: CreateConceptoAdeudoDto | UpdateConceptoAdeudoDto) {
    // Validar tipo de adeudo
    if (dto.idTipoAdeudo) {
      const tipoAdeudo = await this.prisma.tipos_adeudo.findUnique({
        where: { idTipoAdeudo: dto.idTipoAdeudo, activo: true },
      });
      if (!tipoAdeudo) {
        throw new BadRequestException('El tipo de adeudo especificado no existe o no está activo');
      }
    }

    // Validar ley de ingresos
    if (dto.idLeyIngresos) {
      const leyIngresos = await this.prisma.ley_ingresos.findUnique({
        where: { idLeyIngresos: dto.idLeyIngresos, activa: true },
      });
      if (!leyIngresos) {
        throw new BadRequestException('La ley de ingresos especificada no existe o no está activa');
      }
    }

    // Validar artículo de ley
    if (dto.idArticuloLey) {
      const articuloLey = await this.prisma.articulos_ley_ingresos.findUnique({
        where: { idArticuloLey: dto.idArticuloLey, activo: true },
      });
      if (!articuloLey) {
        throw new BadRequestException('El artículo de ley especificado no existe o no está activo');
      }
    }

    // Validar fundamento legal
    if (dto.idFundamentoLegal) {
      const fundamentoLegal = await this.prisma.fundamentos_legales.findUnique({
        where: { idFundamento: dto.idFundamentoLegal, activo: true },
      });
      if (!fundamentoLegal) {
        throw new BadRequestException('El fundamento legal especificado no existe o no está activo');
      }
    }

    // Validar valor UMA si se especifica
    if (dto.idValorUma) {
      const valorUma = await this.prisma.valores_uma.findUnique({
        where: { idValorUma: dto.idValorUma },
      });
      if (!valorUma) {
        throw new BadRequestException('El valor UMA especificado no existe');
      }
    }
  }

  private validarTipoCalculo(dto: CreateConceptoAdeudoDto | UpdateConceptoAdeudoDto) {
    switch (dto.tipoCalculo) {
      case 'uma':
        if (!dto.idValorUma && !dto.umaMinimo && !dto.umaMaximo) {
          throw new BadRequestException(
            'Para tipo de cálculo UMA, debe especificar al menos idValorUma, umaMinimo o umaMaximo'
          );
        }
        break;

      case 'fijo':
        if (!dto.montoFijo) {
          throw new BadRequestException(
            'Para tipo de cálculo fijo, debe especificar montoFijo'
          );
        }
        break;

      case 'porcentaje':
        if (!dto.porcentaje) {
          throw new BadRequestException(
            'Para tipo de cálculo porcentaje, debe especificar porcentaje'
          );
        }
        break;

      case 'unidad':
        if (!dto.unidadMedida || !dto.tarifaPorUnidad) {
          throw new BadRequestException(
            'Para tipo de cálculo unidad, debe especificar unidadMedida y tarifaPorUnidad'
          );
        }
        break;

      default:
        throw new BadRequestException('Tipo de cálculo no válido');
    }
  }

  async findByTipoAdeudo(idTipoAdeudo: number) {
    const conceptos = await this.prisma.conceptos_adeudo.findMany({
      where: { 
        idTipoAdeudo,
        vigente: true,
      },
      include: {
        ley_ingresos: {
          select: {
            anioVigencia: true,
            numeroLey: true,
          },
        },
        valores_uma: {
          select: {
            anio: true,
            valorDiario: true,
          },
        },
      },
      orderBy: [
        { periodoVigencia: 'desc' },
        { codigo: 'asc' },
      ],
    });

    return conceptos;
  }

  async findByPeriodoVigencia(periodoVigencia: number) {
    const conceptos = await this.prisma.conceptos_adeudo.findMany({
      where: { 
        periodoVigencia,
        vigente: true,
      },
      include: {
        tipos_adeudo: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
        ley_ingresos: {
          select: {
            anioVigencia: true,
            numeroLey: true,
          },
        },
      },
      orderBy: [
        { codigo: 'asc' },
      ],
    });

    return conceptos;
  }

  async calcularMonto(idConcepto: number, parametros: any = {}) {
    const concepto = await this.prisma.conceptos_adeudo.findUnique({
      where: { idConcepto },
      include: {
        valores_uma: true,
      },
    });

    if (!concepto) {
      throw new NotFoundException('Concepto de adeudo no encontrado');
    }

    if (!concepto.vigente) {
      throw new BadRequestException('El concepto de adeudo no está vigente');
    }

    let montoCalculado = 0;

    switch (concepto.tipoCalculo) {
      case 'fijo':
        montoCalculado = concepto.montoFijo?.toNumber() || 0;
        break;

      case 'uma':
        const valorUma = concepto.valores_uma?.valorDiario?.toNumber() || 0;
        const umaAplicar = parametros.uma || concepto.umaMinimo?.toNumber() || 0;
        montoCalculado = valorUma * umaAplicar;
        break;

      case 'porcentaje':
        const baseCalculo = parametros.baseCalculo || 0;
        const porcentaje = concepto.porcentaje?.toNumber() || 0;
        montoCalculado = baseCalculo * (porcentaje / 100);
        break;

      case 'unidad':
        const unidades = parametros.unidades || 0;
        const tarifa = concepto.tarifaPorUnidad?.toNumber() || 0;
        montoCalculado = unidades * tarifa;
        break;

      default:
        throw new BadRequestException('Tipo de cálculo no implementado');
    }

    // Aplicar límites mínimos y máximos
    if (concepto.montoMinimo && montoCalculado < concepto.montoMinimo.toNumber()) {
      montoCalculado = concepto.montoMinimo.toNumber();
    }

    if (concepto.montoMaximo && montoCalculado > concepto.montoMaximo.toNumber()) {
      montoCalculado = concepto.montoMaximo.toNumber();
    }

    return {
      concepto: {
        idConcepto: concepto.idConcepto,
        codigo: concepto.codigo,
        nombre: concepto.nombre,
        tipoCalculo: concepto.tipoCalculo,
      },
      parametrosUtilizados: parametros,
      montoCalculado: Number(montoCalculado.toFixed(2)),
      detalleCalculo: {
        montoBase: concepto.montoFijo?.toNumber(),
        valorUma: concepto.valores_uma?.valorDiario?.toNumber(),
        porcentaje: concepto.porcentaje?.toNumber(),
        tarifa: concepto.tarifaPorUnidad?.toNumber(),
        montoMinimo: concepto.montoMinimo?.toNumber(),
        montoMaximo: concepto.montoMaximo?.toNumber(),
      },
    };
  }

  /**
   * Calcula montos de conceptos con descuentos aplicables
   * Este servicio es SOLO para adeudos nuevos (sin recargos)
   */
  async calcularMontoConDescuentos(input: CalcularMontoInputDto): Promise<CalcularMontoOutputDto> {
    const erroresGenerales: string[] = [];
    const advertenciasGenerales: string[] = [];
    const detalleConceptos: ConceptoCalculadoDto[] = [];

    try {
      // 1. Validar que hay conceptos
      if (!input.conceptos || input.conceptos.length === 0) {
        throw new BadRequestException('Debe proporcionar al menos un concepto para calcular');
      }

      // 2. Obtener el valor UMA vigente actual
      const valorUmaVigente = await this.prisma.valores_uma.findFirst({
        where: { esVigente: true },
        orderBy: { anio: 'desc' },
      });

      if (!valorUmaVigente) {
        throw new BadRequestException('No se encontró un valor UMA vigente en el sistema');
      }

      const valorUmaDiario = valorUmaVigente.valorDiario.toNumber();
      const fechaActual = new Date();

      // 3. Procesar cada concepto
      for (const conceptoInput of input.conceptos) {
        try {
          // 3.1 Validar y obtener el concepto
          const concepto = await this.prisma.conceptos_adeudo.findUnique({
            where: { idConcepto: conceptoInput.idConcepto },
            include: {
              valores_uma: true,
              articulos_ley_ingresos: true,
              fundamentos_legales: true,
              concepto_descuento: {
                where: { activo: true },
                include: {
                  descuentos: true,
                },
                orderBy: { prioridadEspecifica: 'asc' },
              },
            },
          });

          if (!concepto) {
            erroresGenerales.push(`Concepto con ID ${conceptoInput.idConcepto} no encontrado`);
            continue;
          }

          // Validaciones críticas del concepto
          const erroresConcepto: string[] = [];
          const advertenciasConcepto: string[] = [];

          if (!concepto.vigente) {
            erroresConcepto.push('El concepto no está vigente');
          }

          if (concepto.tipoCalculo !== 'uma') {
            erroresConcepto.push(`Tipo de cálculo "${concepto.tipoCalculo}" no soportado. Solo se soporta "uma"`);
          }

          if (!concepto.idValorUma) {
            erroresConcepto.push('El concepto no tiene un valor UMA configurado');
          }

          if (!concepto.umaMinimo || !concepto.umaMaximo) {
            erroresConcepto.push('El concepto no tiene UMA mínimo o máximo configurado');
          }

          if (concepto.umaMinimo && concepto.umaMaximo && concepto.umaMinimo.toNumber() > concepto.umaMaximo.toNumber()) {
            erroresConcepto.push('El UMA mínimo no puede ser mayor al UMA máximo');
          }

          // Si hay errores críticos, no procesar este concepto
          if (erroresConcepto.length > 0) {
            detalleConceptos.push({
              idConcepto: concepto.idConcepto,
              codigo: concepto.codigo,
              nombre: concepto.nombre,
              umaMinimo: concepto.umaMinimo?.toNumber() || 0,
              umaMaximo: concepto.umaMaximo?.toNumber() || 0,
              valorUmaDiario,
              montoBaseMinimo: 0,
              montoBaseMaximo: 0,
              descuentosAplicados: [],
              totalDescuentoMinimo: 0,
              totalDescuentoMaximo: 0,
              montoFinalMinimo: 0,
              montoFinalMaximo: 0,
              errores: erroresConcepto,
              advertencias: advertenciasConcepto,
            });
            continue;
          }

          // 3.2 Calcular montos base
          const umaMinimo = concepto.umaMinimo!.toNumber();
          const umaMaximo = concepto.umaMaximo!.toNumber();
          const montoBaseMinimo = umaMinimo * valorUmaDiario;
          const montoBaseMaximo = umaMaximo * valorUmaDiario;

          // 3.3 Obtener y validar descuentos aplicables
          const descuentosAplicados: DescuentoAplicadoDetalleDto[] = [];
          const descuentosParaAplicar: Array<{
            descuento: any;
            prioridad: number;
            esAutomatico: boolean;
          }> = [];

          for (const conceptoDesc of concepto.concepto_descuento) {
            const descuento = conceptoDesc.descuentos;

            // Validaciones del descuento
            if (!descuento.activo) continue;

            // Validar vigencia temporal
            if (descuento.fechaInicioVigencia && descuento.fechaInicioVigencia > fechaActual) {
              advertenciasConcepto.push(
                `Descuento "${descuento.nombre}" aún no está vigente`
              );
              continue;
            }

            if (descuento.fechaFinVigencia && descuento.fechaFinVigencia < fechaActual) {
              advertenciasConcepto.push(
                `Descuento "${descuento.nombre}" ya no está vigente`
              );
              continue;
            }

            // Validar días de aplicación desde la fecha de infracción
            if (descuento.diasAplicacion) {
              const fechaLimite = new Date(conceptoInput.fechaInfraccion);
              fechaLimite.setDate(fechaLimite.getDate() + descuento.diasAplicacion);
              
              if (fechaActual > fechaLimite) {
                advertenciasConcepto.push(
                  `Descuento "${descuento.nombre}" ya no es aplicable (venció ${descuento.diasAplicacion} días después de la infracción)`
                );
                continue;
              }
            }

            // Validar si el descuento es aplicable
            const esAutomatico =
              conceptoDesc.aplicaAutomaticamente || descuento.aplicableAutomaticamente;
            const esManual = conceptoInput.descuentosAplicar?.includes(descuento.idDescuento);

            if (esAutomatico || esManual) {
              // Validar valor del descuento
              if (descuento.valor.toNumber() <= 0) {
                advertenciasConcepto.push(
                  `Descuento "${descuento.nombre}" tiene un valor inválido`
                );
                continue;
              }

              descuentosParaAplicar.push({
                descuento: {
                  ...descuento,
                  prioridadEspecifica: conceptoDesc.prioridadEspecifica,
                  parametrosEspecificos: conceptoDesc.parametrosEspecificos,
                },
                prioridad: conceptoDesc.prioridadEspecifica || descuento.prioridadAplicacion,
                esAutomatico,
              });
            }
          }

          // 3.4 Validar acumulación de descuentos
          const tieneDescuentoNoAcumulable = descuentosParaAplicar.some(
            (d) => !d.descuento.acumulableConOtros
          );

          if (tieneDescuentoNoAcumulable && descuentosParaAplicar.length > 1) {
            // Si hay un descuento no acumulable, solo aplicar ese
            const descuentoNoAcumulable = descuentosParaAplicar.find(
              (d) => !d.descuento.acumulableConOtros
            );
            descuentosParaAplicar.length = 0;
            if (descuentoNoAcumulable) {
              descuentosParaAplicar.push(descuentoNoAcumulable);
            }
            advertenciasConcepto.push(
              'Se aplicó solo el descuento no acumulable de mayor prioridad'
            );
          }

          // 3.5 Ordenar descuentos por prioridad (menor = primero)
          descuentosParaAplicar.sort((a, b) => a.prioridad - b.prioridad);

          // 3.6 Aplicar descuentos
          let montoActualMinimo = montoBaseMinimo;
          let montoActualMaximo = montoBaseMaximo;

          for (const { descuento, esAutomatico } of descuentosParaAplicar) {
            let montoDescontadoMinimo = 0;
            let montoDescontadoMaximo = 0;
            let porcentajeAplicado: number | undefined;

            // Obtener parámetros específicos si existen
            const parametrosEsp = descuento.parametrosEspecificos as any;
            const valorDescuento = parametrosEsp?.valor || descuento.valor.toNumber();

            switch (descuento.tipoCalculo) {
              case 'porcentaje':
                porcentajeAplicado = valorDescuento;
                montoDescontadoMinimo = montoActualMinimo * (valorDescuento / 100);
                montoDescontadoMaximo = montoActualMaximo * (valorDescuento / 100);
                break;

              case 'monto_fijo':
                montoDescontadoMinimo = valorDescuento;
                montoDescontadoMaximo = valorDescuento;
                break;

              case 'uma_fija':
                const montoUmaFija = valorDescuento * valorUmaDiario;
                montoDescontadoMinimo = montoUmaFija;
                montoDescontadoMaximo = montoUmaFija;
                break;

              default:
                advertenciasConcepto.push(
                  `Tipo de cálculo "${descuento.tipoCalculo}" no soportado para descuento "${descuento.nombre}"`
                );
                continue;
            }

            // CRÍTICO: El descuento NUNCA puede ser mayor al monto actual
            montoDescontadoMinimo = Math.min(montoDescontadoMinimo, montoActualMinimo);
            montoDescontadoMaximo = Math.min(montoDescontadoMaximo, montoActualMaximo);

            // Aplicar límites del descuento
            if (descuento.valorMinimo) {
              const minimo = descuento.valorMinimo.toNumber();
              montoDescontadoMinimo = Math.max(montoDescontadoMinimo, minimo);
              montoDescontadoMaximo = Math.max(montoDescontadoMaximo, minimo);
            }

            if (descuento.valorMaximo) {
              const maximo = descuento.valorMaximo.toNumber();
              montoDescontadoMinimo = Math.min(montoDescontadoMinimo, maximo);
              montoDescontadoMaximo = Math.min(montoDescontadoMaximo, maximo);
            }

            // Aplicar descuento
            montoActualMinimo -= montoDescontadoMinimo;
            montoActualMaximo -= montoDescontadoMaximo;

            // Asegurar que no sea negativo
            montoActualMinimo = Math.max(0, montoActualMinimo);
            montoActualMaximo = Math.max(0, montoActualMaximo);

            // Registrar descuento aplicado (promedio de min y max para el registro)
            const montoDescontadoPromedio = (montoDescontadoMinimo + montoDescontadoMaximo) / 2;

            descuentosAplicados.push({
              idDescuento: descuento.idDescuento,
              codigo: descuento.codigo,
              nombre: descuento.nombre,
              tipoCalculo: descuento.tipoCalculo,
              valor: valorDescuento,
              porcentajeAplicado,
              montoDescontado: Number(montoDescontadoPromedio.toFixed(2)),
              aplicadoAutomaticamente: esAutomatico,
              prioridad: descuento.prioridadEspecifica || descuento.prioridadAplicacion,
            });
          }

          // 3.7 Calcular totales de descuentos
          const totalDescuentoMinimo = montoBaseMinimo - montoActualMinimo;
          const totalDescuentoMaximo = montoBaseMaximo - montoActualMaximo;

          // 3.8 Agregar al detalle
          detalleConceptos.push({
            idConcepto: concepto.idConcepto,
            codigo: concepto.codigo,
            nombre: concepto.nombre,
            umaMinimo,
            umaMaximo,
            valorUmaDiario,
            montoBaseMinimo: Number(montoBaseMinimo.toFixed(2)),
            montoBaseMaximo: Number(montoBaseMaximo.toFixed(2)),
            descuentosAplicados,
            totalDescuentoMinimo: Number(totalDescuentoMinimo.toFixed(2)),
            totalDescuentoMaximo: Number(totalDescuentoMaximo.toFixed(2)),
            montoFinalMinimo: Number(montoActualMinimo.toFixed(2)),
            montoFinalMaximo: Number(montoActualMaximo.toFixed(2)),
            errores: erroresConcepto.length > 0 ? erroresConcepto : undefined,
            advertencias: advertenciasConcepto.length > 0 ? advertenciasConcepto : undefined,
          });
        } catch (error) {
          erroresGenerales.push(
            `Error procesando concepto ${conceptoInput.idConcepto}: ${error.message}`
          );
        }
      }

      // 4. Calcular totales generales
      const totales = detalleConceptos.reduce(
        (acc, concepto) => {
          if (!concepto.errores || concepto.errores.length === 0) {
            acc.totalUmaMinimo += concepto.umaMinimo;
            acc.totalUmaMaximo += concepto.umaMaximo;
            acc.totalMontoBaseMinimo += concepto.montoBaseMinimo;
            acc.totalMontoBaseMaximo += concepto.montoBaseMaximo;
            acc.descuentoUmaMinimo += concepto.totalDescuentoMinimo;
            acc.descuentoUmaMaximo += concepto.totalDescuentoMaximo;
            acc.totalConDescuentoMinimo += concepto.montoFinalMinimo;
            acc.totalConDescuentoMaximo += concepto.montoFinalMaximo;
          }
          return acc;
        },
        {
          totalUmaMinimo: 0,
          totalUmaMaximo: 0,
          totalMontoBaseMinimo: 0,
          totalMontoBaseMaximo: 0,
          descuentoUmaMinimo: 0,
          descuentoUmaMaximo: 0,
          totalConDescuentoMinimo: 0,
          totalConDescuentoMaximo: 0,
        }
      );

      // 5. Construir respuesta
      return {
        success: erroresGenerales.length === 0,
        message:
          erroresGenerales.length === 0
            ? 'Cálculo completado exitosamente'
            : 'Cálculo completado con errores',
        ...totales,
        totalUmaMinimo: Number(totales.totalUmaMinimo.toFixed(2)),
        totalUmaMaximo: Number(totales.totalUmaMaximo.toFixed(2)),
        totalMontoBaseMinimo: Number(totales.totalMontoBaseMinimo.toFixed(2)),
        totalMontoBaseMaximo: Number(totales.totalMontoBaseMaximo.toFixed(2)),
        descuentoUmaMinimo: Number(totales.descuentoUmaMinimo.toFixed(2)),
        descuentoUmaMaximo: Number(totales.descuentoUmaMaximo.toFixed(2)),
        totalConDescuentoMinimo: Number(totales.totalConDescuentoMinimo.toFixed(2)),
        totalConDescuentoMaximo: Number(totales.totalConDescuentoMaximo.toFixed(2)),
        detalleConceptos,
        valorUmaUtilizado: valorUmaDiario,
        anioUmaUtilizado: valorUmaVigente.anio,
        fechaCalculo: fechaActual,
        erroresGenerales: erroresGenerales.length > 0 ? erroresGenerales : undefined,
        advertenciasGenerales: advertenciasGenerales.length > 0 ? advertenciasGenerales : undefined,
      };
    } catch (error) {
      console.error('Error en calcularMontoConDescuentos:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Error al calcular montos con descuentos: ${error.message}`
      );
    }
  }
}
