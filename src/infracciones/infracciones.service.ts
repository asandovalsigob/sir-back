import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ShortIdService } from '../common/services/short-id.service';
import { CreateInfraccionDto } from './dto/create-infraccion.dto';
import { UpdateInfraccionDto } from './dto/update-infraccion.dto';
import { Prisma } from '@prisma/client';
import { 
  DashboardResponse, 
  DashboardKpis, 
  InfraccionPorHora, 
  InfraccionPorDia,
  InfraccionPorTipo,
  InfraccionPorOficial,
  EstadisticasDirecciones,
  UltimaInfraccionDashboard,
  InfraccionParaMapa
} from './dto/dashboard-response.dto';

@Injectable()
export class InfraccionesService {
  constructor(
    private prisma: PrismaService,
    private shortIdService: ShortIdService,
  ) { }

  /**
   * Configuración de selects comunes para reutilización
   */
  private readonly commonSelects = {
    tipoInfraccion: {
      idTipoInfraccion: true,
      codigo: true,
      nombre: true,
      descripcion: true,
    },
    contribuyente: {
      idContribuyente: true,
      nombre: true,
      apellidoPaterno: true,
      apellidoMaterno: true,
      rfc: true,
    },
    infractorNoRegistrado: {
      idInfractorNoRegistrado: true,
      nombreCompleto: true,
    },
    estadoAdeudo: {
      idEstado: true,
      nombre: true,
      descripcion: true,
    },
    direccion: {
      idDireccionInfraccion: true,
      calle: true,
      numeroExterior: true,
      colonia: true,
      municipio: true,
      estado: true,
      codigoPostal: true,
      entreCalle1: true,
      entreCalle2: true,
      referencias: true,
      latitud: true,
      longitud: true,
    },
    oficial: {
      idOficial: true,
      nombre: true,
      apellidoPaterno: true,
      apellidoMaterno: true,
      numeroOficial: true,
    },
  };

  /**
   * Obtiene rango de fechas para hoy (inicio y fin del día)
   */
  private getTodayDateRange(): { inicio: Date; fin: Date } {
    const inicio = new Date();
    inicio.setHours(0, 0, 0, 0);
    const fin = new Date();
    fin.setHours(23, 59, 59, 999);
    return { inicio, fin };
  }

  /**
   * Obtiene fecha de hace N días
   */
  private getDateDaysAgo(days: number): Date {
    const date = new Date();
    date.setDate(date.getDate() - days);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  async create(createInfraccionDto: CreateInfraccionDto) {
    // Validar existencia de IDs de referencia si se proporcionan
    if (createInfraccionDto.idTipoInfraccion) {
      const tipoInfraccion = await this.prisma.tipos_infraccion.findUnique({
        where: { idTipoInfraccion: createInfraccionDto.idTipoInfraccion },
      });
      if (!tipoInfraccion) {
        throw new BadRequestException('El ID de tipo de infracción no es válido.');
      }
    }
    if (createInfraccionDto.idDireccionInfraccion) {
      const direccion = await this.prisma.direcciones_infracciones.findUnique({
        where: { idDireccionInfraccion: createInfraccionDto.idDireccionInfraccion },
      });
      if (!direccion) {
        throw new BadRequestException('El ID de dirección de infracción no es válido.');
      }
    }
    if (createInfraccionDto.idOficial) {
      const oficial = await this.prisma.oficiales.findUnique({
        where: { idOficial: createInfraccionDto.idOficial },
      });
      if (!oficial) {
        throw new BadRequestException('El ID de oficial no es válido.');
      }
    }
    if (createInfraccionDto.idEstado) {
      const estado = await this.prisma.estados_adeudo.findUnique({
        where: { idEstado: createInfraccionDto.idEstado },
      });
      if (!estado) {
        throw new BadRequestException('El ID de estado no es válido.');
      }
    }
    if (createInfraccionDto.idCanalRegistro) {
      const canal = await this.prisma.canales_registro.findUnique({
        where: { idCanalRegistro: createInfraccionDto.idCanalRegistro },
      });
      if (!canal) {
        throw new BadRequestException('El ID de canal de registro no es válido.');
      }
    }
    if (createInfraccionDto.idTerminal) {
      const terminal = await this.prisma.terminales.findUnique({
        where: { idTerminal: createInfraccionDto.idTerminal },
      });
      if (!terminal) {
        throw new BadRequestException('El ID de terminal no es válido.');
      }
    }
    if (createInfraccionDto.idContribuyente) {
      const contribuyente = await this.prisma.contribuyentes.findUnique({
        where: { idContribuyente: createInfraccionDto.idContribuyente },
      });
      if (!contribuyente) {
        throw new BadRequestException('El ID de contribuyente no es válido.');
      }
    }
    if (createInfraccionDto.idInfractorNoRegistrado) {
      const infractor = await this.prisma.infractores_no_registrados.findUnique({
        where: { idInfractorNoRegistrado: createInfraccionDto.idInfractorNoRegistrado },
      });
      if (!infractor) {
        throw new BadRequestException('El ID de infractor no registrado no es válido.');
      }
    }
    if (createInfraccionDto.idVehiculoOficial) {
      const vehiculoOficial = await this.prisma.vehiculos_oficiales.findUnique({
        where: { idVehiculoOficial: createInfraccionDto.idVehiculoOficial },
      });
      if (!vehiculoOficial) {
        throw new BadRequestException('El ID de vehículo oficial no es válido.');
      }
    }
    if (createInfraccionDto.idVehiculoInfraccion) {
      const vehiculoInfraccion = await this.prisma.vehiculos_infraccion.findUnique({
        where: { idVehiculoInfraccion: createInfraccionDto.idVehiculoInfraccion },
      });
      if (!vehiculoInfraccion) {
        throw new BadRequestException('El ID de vehículo de infracción no es válido.');
      }
    }
    if (createInfraccionDto.idPatrulla) {
      const patrulla = await this.prisma.patrullas.findUnique({
        where: { idPatrulla: createInfraccionDto.idPatrulla },
      });
      if (!patrulla) {
        throw new BadRequestException('El ID de patrulla no es válido.');
      }
    }
    try {
      // Validar que al menos uno de los identificadores del infractor esté presente O que ninguno esté presente
      const tieneContribuyente = !!createInfraccionDto.idContribuyente;
      const tieneInfractorNoRegistrado = !!createInfraccionDto.idInfractorNoRegistrado;

      if (tieneContribuyente && tieneInfractorNoRegistrado) {
        throw new BadRequestException('No se puede especificar tanto idContribuyente como idInfractorNoRegistrado al mismo tiempo');
      }

      // Validar que el canal de registro existe
      const canalRegistro = await this.prisma.canales_registro.findUnique({
        where: { idCanalRegistro: createInfraccionDto.idCanalRegistro },
      });
      if (!canalRegistro) {
        throw new BadRequestException('Canal de Registro con el ID proporcionado no es válido.');
      }

      // Generar folio automático si no se proporciona
      // Usa ShortIdService para generar un folio corto sin guiones
      // Opcionalmente puede usar el ID de la terminal para mayor unicidad
      let folio = createInfraccionDto.folio;
      if (!folio) {
        folio = await this.shortIdService.generateFolioInfraccion(
          createInfraccionDto.idTerminal?.toString()
        );
      }

      // Crear la infracción - solo enviamos los campos que se proporcionaron
      const dataToCreate: any = {
        folio,
        fechaHora: new Date(createInfraccionDto.fechaHora),
        idTipoInfraccion: createInfraccionDto.idTipoInfraccion,
        idDireccionInfraccion: createInfraccionDto.idDireccionInfraccion,
        idOficial: createInfraccionDto.idOficial,
        idEstado: createInfraccionDto.idEstado,
        idCanalRegistro: createInfraccionDto.idCanalRegistro,
        montoInfraccion: createInfraccionDto.montoInfraccion,
        idUsuarioCreacion: createInfraccionDto.idUsuarioCreacion,
        fechaRegistro: new Date(),
        fechaUltimaActualizacion: new Date(),
        folioBoleta: createInfraccionDto.folioBoleta,
        pruebaAlcoholemia: createInfraccionDto.pruebaAlcoholemia,
        resultadoPruebaAlcoholemia: createInfraccionDto.resultadoPruebaAlcoholemia,
      };

      // Solo agregar campos opcionales si se proporcionaron
      if (createInfraccionDto.idContribuyente) {
        dataToCreate.idContribuyente = createInfraccionDto.idContribuyente;
      }
      if (createInfraccionDto.idInfractorNoRegistrado) {
        dataToCreate.idInfractorNoRegistrado = createInfraccionDto.idInfractorNoRegistrado;
      }
      if (createInfraccionDto.idVehiculoOficial) {
        dataToCreate.idVehiculoOficial = createInfraccionDto.idVehiculoOficial;
      }
      if (createInfraccionDto.idVehiculoInfraccion) {
        dataToCreate.idVehiculoInfraccion = createInfraccionDto.idVehiculoInfraccion;
      }
      if (createInfraccionDto.idPatrulla) {
        dataToCreate.idPatrulla = createInfraccionDto.idPatrulla;
      }
      if (createInfraccionDto.idTerminal) {
        dataToCreate.idTerminal = createInfraccionDto.idTerminal;
      }
      if (createInfraccionDto.montoConDescuento !== undefined) {
        dataToCreate.montoConDescuento = createInfraccionDto.montoConDescuento;
      }
      if (createInfraccionDto.observacionesGenerales) {
        dataToCreate.observacionesGenerales = createInfraccionDto.observacionesGenerales;
      }
      if (createInfraccionDto.observacionesInfraccion) {
        dataToCreate.observacionesInfraccion = createInfraccionDto.observacionesInfraccion;
      }
      if (createInfraccionDto.observacionesInfractor) {
        dataToCreate.observacionesInfractor = createInfraccionDto.observacionesInfractor;
      }
      if (createInfraccionDto.observacionesVehiculo) {
        dataToCreate.observacionesVehiculo = createInfraccionDto.observacionesVehiculo;
      }
      if (createInfraccionDto.tieneMalComportamiento !== undefined) {
        dataToCreate.tieneMalComportamiento = createInfraccionDto.tieneMalComportamiento;
      }
      if (createInfraccionDto.fechaSincronizacion) {
        dataToCreate.fechaSincronizacion = new Date(createInfraccionDto.fechaSincronizacion);
      }
      if (createInfraccionDto.estadoSincronizacion) {
        dataToCreate.estadoSincronizacion = createInfraccionDto.estadoSincronizacion;
      }
      if (createInfraccionDto.fechaCancelacion) {
        dataToCreate.fechaCancelacion = new Date(createInfraccionDto.fechaCancelacion);
      }
      if (createInfraccionDto.motivoCancelacion) {
        dataToCreate.motivoCancelacion = createInfraccionDto.motivoCancelacion;
      }
      if (createInfraccionDto.idUsuarioCancelo) {
        dataToCreate.idUsuarioCancelo = createInfraccionDto.idUsuarioCancelo;
      }
      if (createInfraccionDto.idUsuarioUltimaActualizacion) {
        dataToCreate.idUsuarioUltimaActualizacion = createInfraccionDto.idUsuarioUltimaActualizacion;
      }

      const infraccion = await this.prisma.infracciones.create({
        data: dataToCreate,
        include: {
          tipos_infraccion: true,
          contribuyentes: true,
          infractores_no_registrados: true,
          estados_adeudo: true,
          direcciones_infracciones: true,
          oficiales: true,
          canales_registro: true,
        },
      });

      return {
        success: true,
        message: 'Infracción creada exitosamente',
        data: infraccion,
      };
    } catch (error) {
      console.error('Error al crear infracción:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al crear la infracción');
    }
  }

  async findAll(filtros: any) {
    try {
      const where: any = {};
      let page = 1;
      let pageSize = 20;

      if (filtros) {
        if (filtros.folio) {
          where.folio = { contains: filtros.folio, mode: 'insensitive' };
        }
        if (filtros.folioBoleta) {
          where.folioBoleta = { contains: filtros.folioBoleta, mode: 'insensitive' };
        }
        if (filtros.placa) {
          where.vehiculos_infraccion = {
            placaCapturada: { contains: filtros.placa, mode: 'insensitive' },
          };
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

      const [infracciones, total] = await Promise.all([
        this.prisma.infracciones.findMany({
          where,
          orderBy: { fechaRegistro: 'desc' },
          include: {
            tipos_infraccion: {
              select: {
                idTipoInfraccion: true,
                codigo: true,
                nombre: true,
              },
            },
            contribuyentes: {
              select: {
                idContribuyente: true,
                nombre: true,
                rfc: true,
              },
            },
            infractores_no_registrados: {
              select: {
                idInfractorNoRegistrado: true,
                nombreCompleto: true,
              },
            },
            estados_adeudo: {
              select: {
                idEstado: true,
                nombre: true,
                codigo: true,
              },
            },
            vehiculos_infraccion: {
              select: {
                placaCapturada: true,
                marcaCapturada: true,
                submarcaCapturada: true,
                colorCapturado: true,
                anioCapturado: true,
              },
            },
          },
          skip,
          take,
        }),
        this.prisma.infracciones.count({ where }),
      ]);

      const totalPages = Math.ceil(total / pageSize);

      return {
        data: infracciones,
        total,
        page,
        pageSize,
        totalPages,
      };
    } catch (error) {
      console.error('Error al obtener infracciones:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener las infracciones');
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la infracción debe ser un número válido mayor a 0');
      }

      const infraccion = await this.prisma.infracciones.findUnique({
        where: { idInfraccion: id },
        include: {
          tipos_infraccion: true,
          contribuyentes: true,
          infractores_no_registrados: true,
          estados_adeudo: true,
          direcciones_infracciones: true,
          oficiales: true,
          patrullas: true,
          vehiculos_oficiales: true,
          vehiculos_infraccion: true,
          canales_registro: true,
          terminales: true,

          // Conceptos de la infracción con información completa
          infraccion_conceptos: {
            select: {
              idInfraccionConcepto: true,
              idConcepto: true,
              umaAplicada: true,
              observaciones: true,
              fechaAplicacion: true,

              // Información del concepto de adeudo
              conceptos_adeudo: {
                select: {
                  codigo: true,
                  nombre: true,
                  descripcion: true,
                  tipoCalculo: true,
                  umaMinimo: true,
                  umaMaximo: true,
                  montoFijo: true,
                  porcentaje: true,
                  montoMinimo: true,
                  montoMaximo: true,
                  unidadMedida: true,
                  periodoVigencia: true,

                  // Información de las leyes y fundamentos
                  articulos_ley_ingresos: {
                    select: {
                      numeroArticulo: true,
                      titulo: true,
                      fraccion: true,
                      inciso: true,
                      textoCompleto: true,
                    },
                  },
                  fundamentos_legales: {
                    select: {
                      codigo: true,
                      nombre: true,
                      descripcion: true,
                    },
                  },
                  ley_ingresos: {
                    select: {
                      esVigente: true,
                      anioVigencia: true,
                      numeroLey: true,
                    },
                  },
                  tipos_adeudo: {
                    select: {
                      codigo: true,
                      nombre: true,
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
              },
            },
          },
        },
      });

      if (!infraccion) {
        throw new NotFoundException(`Infracción con ID ${id} no encontrada`);
      }

      return {
        success: true,
        message: 'Infracción obtenida exitosamente',
        data: infraccion,
      };
    } catch (error) {
      console.error('Error al obtener infracción:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al obtener la infracción');
    }
  }

  async update(id: number, updateInfraccionDto: UpdateInfraccionDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la infracción debe ser un número válido mayor a 0');
      }

      // Verificar que la infracción existe
      const infraccionExistente = await this.prisma.infracciones.findUnique({
        where: { idInfraccion: id },
      });

      if (!infraccionExistente) {
        throw new NotFoundException(`Infracción con ID ${id} no encontrada`);
      }

      // Preparar datos para actualización
      const updateData: any = {
        ...updateInfraccionDto,
        fechaUltimaActualizacion: new Date(),
        ...(updateInfraccionDto.fechaHora && {
          fechaHora: new Date(updateInfraccionDto.fechaHora)
        }),
        ...(updateInfraccionDto.fechaCancelacion && {
          fechaCancelacion: new Date(updateInfraccionDto.fechaCancelacion)
        }),
      };

      // Remover campos undefined para evitar sobrescribir con valores nulos
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      const infraccionActualizada = await this.prisma.infracciones.update({
        where: { idInfraccion: id },
        data: updateData,
        include: {
          tipos_infraccion: true,
          contribuyentes: true,
          infractores_no_registrados: true,
          estados_adeudo: true,
        },
      });

      return {
        success: true,
        message: 'Infracción actualizada exitosamente',
        data: infraccionActualizada,
      };
    } catch (error) {
      console.error('Error al actualizar infracción:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al actualizar la infracción');
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la infracción debe ser un número válido mayor a 0');
      }

      // Verificar que la infracción existe
      const infraccionExistente = await this.prisma.infracciones.findUnique({
        where: { idInfraccion: id },
      });

      if (!infraccionExistente) {
        throw new NotFoundException(`Infracción con ID ${id} no encontrada`);
      }

      // Hacer eliminación lógica cambiando el estado
      const estadoCancelado = await this.prisma.estados_adeudo.findFirst({
        where: { codigo: 'CANCELADO' },
      });

      if (!estadoCancelado) {
        throw new BadRequestException('No se encontró el estado "CANCELADO" para realizar la eliminación lógica');
      }

      const infraccionCancelada = await this.prisma.infracciones.update({
        where: { idInfraccion: id },
        data: {
          idEstado: estadoCancelado.idEstado,
          fechaCancelacion: new Date(),
          motivoCancelacion: 'Eliminación lógica por eliminación de registro',
          fechaUltimaActualizacion: new Date(),
        },
      });

      return {
        success: true,
        message: 'Infracción cancelada exitosamente (eliminación lógica)',
        data: {
          infraccion: infraccionCancelada,
          tipoEliminacion: 'logica',
        },
      };
    } catch (error) {
      console.error('Error al eliminar infracción:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al eliminar la infracción');
    }
  }

  async findByContribuyente(idContribuyente: number, page: number = 1, limit: number = 10) {
    try {
      if (!idContribuyente || idContribuyente <= 0) {
        throw new BadRequestException('El ID del contribuyente debe ser un número válido mayor a 0');
      }

      const skip = (page - 1) * limit;

      const [infracciones, total] = await Promise.all([
        this.prisma.infracciones.findMany({
          where: { idContribuyente },
          skip,
          take: limit,
          orderBy: { fechaHora: 'desc' },
          include: {
            tipos_infraccion: true,
            estados_adeudo: true,
          },
        }),
        this.prisma.infracciones.count({
          where: { idContribuyente },
        }),
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        success: true,
        message: 'Infracciones del contribuyente obtenidas exitosamente',
        data: {
          infracciones,
          idContribuyente,
          pagination: {
            total,
            totalPages,
            currentPage: page,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
          },
        },
      };
    } catch (error) {
      console.error('Error al obtener infracciones por contribuyente:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al obtener infracciones por contribuyente');
    }
  }

  async findByFolio(folio: string) {
    try {
      if (!folio || folio.trim().length === 0) {
        throw new BadRequestException('El folio es requerido');
      }

      const infraccion = await this.prisma.infracciones.findUnique({
        where: { folio: folio.trim() },
        include: {
          tipos_infraccion: true,
          contribuyentes: true,
          infractores_no_registrados: true,
          estados_adeudo: true,
        },
      });

      if (!infraccion) {
        throw new NotFoundException(`Infracción con folio ${folio} no encontrada`);
      }

      return {
        success: true,
        message: 'Infracción encontrada exitosamente',
        data: infraccion,
      };
    } catch (error) {
      console.error('Error al buscar infracción por folio:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al buscar infracción por folio');
    }
  }

  async getEstadisticas() {
    try {
      const [total, porEstado, montoTotal] = await Promise.all([
        this.prisma.infracciones.count(),

        this.prisma.infracciones.groupBy({
          by: ['idEstado'],
          _count: {
            idInfraccion: true,
          },
        }),

        this.prisma.infracciones.aggregate({
          _sum: {
            montoInfraccion: true,
          },
        }),
      ]);

      return {
        success: true,
        message: 'Estadísticas obtenidas exitosamente',
        data: {
          total,
          montoTotal: montoTotal._sum.montoInfraccion || 0,
          porEstado,
        },
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener estadísticas');
    }
  }

  async buscarPorPlaca(placa: string) {
    try {
      if (!placa || placa.trim().length === 0) {
        throw new BadRequestException('La placa es requerida para la búsqueda');
      }

      const infracciones = await this.prisma.infracciones.findMany({
        where: {
          vehiculos_infraccion: {
            placaCapturada: {
              contains: placa.trim().toUpperCase(),
              mode: 'insensitive',
            },
          },
        },
        include: {
          tipos_infraccion: true,
          estados_adeudo: true,
          vehiculos_infraccion: true,
          contribuyentes: true,
          infractores_no_registrados: true,
        },
        orderBy: { fechaHora: 'desc' },
        take: 50,
      });

      return {
        success: true,
        message: `Infracciones encontradas para la placa: ${placa}`,
        data: {
          placa: placa.trim().toUpperCase(),
          infracciones,
          total: infracciones.length,
        },
      };
    } catch (error) {
      console.error('Error en búsqueda por placa:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor en búsqueda por placa');
    }
  }

  async cancelarInfraccion(id: number, motivo: string, idUsuarioCancelo: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la infracción debe ser un número válido mayor a 0');
      }

      if (!motivo || motivo.trim().length === 0) {
        throw new BadRequestException('El motivo de cancelación es requerido');
      }

      if (!idUsuarioCancelo || idUsuarioCancelo <= 0) {
        throw new BadRequestException('El ID del usuario que cancela debe ser un número válido mayor a 0');
      }

      // Verificar que la infracción existe
      const infraccionExistente = await this.prisma.infracciones.findUnique({
        where: { idInfraccion: id },
      });

      if (!infraccionExistente) {
        throw new NotFoundException(`Infracción con ID ${id} no encontrada`);
      }

      // Verificar que no esté ya cancelada
      if (infraccionExistente.fechaCancelacion) {
        throw new BadRequestException('La infracción ya se encuentra cancelada');
      }

      // Buscar estado "CANCELADO"
      const estadoCancelado = await this.prisma.estados_adeudo.findFirst({
        where: { codigo: 'CANCELADO' },
      });

      if (!estadoCancelado) {
        throw new BadRequestException('No se encontró el estado "CANCELADO" para cancelar la infracción');
      }

      const infraccionCancelada = await this.prisma.infracciones.update({
        where: { idInfraccion: id },
        data: {
          idEstado: estadoCancelado.idEstado,
          fechaCancelacion: new Date(),
          motivoCancelacion: motivo.trim(),
          idUsuarioCancelo,
          fechaUltimaActualizacion: new Date(),
          idUsuarioUltimaActualizacion: idUsuarioCancelo,
        },
        include: {
          estados_adeudo: true,
          tipos_infraccion: true,
        },
      });

      return {
        success: true,
        message: 'Infracción cancelada exitosamente',
        data: infraccionCancelada,
      };
    } catch (error) {
      console.error('Error al cancelar infracción:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al cancelar la infracción');
    }
  }

  async consultaPublicaPorFolioYPlaca(folio?: string, folioBoleta?: string, placa?: string) {
    try {
      // Validación de entrada: al menos un parámetro requerido
      const tieneParametros =
        (folio && folio.trim().length > 0) ||
        (folioBoleta && folioBoleta.trim().length > 0) ||
        (placa && placa.trim().length > 0);

      if (!tieneParametros) {
        throw new BadRequestException('Debe proporcionar al menos un parámetro de búsqueda: folio, folioBoleta o placa');
      }

      // Normalizar inputs una sola vez
      const folioNormalizado = folio?.trim();
      const folioBoletaNormalizado = folioBoleta?.trim();
      const placaNormalizada = placa?.trim().toUpperCase();

      // Construir whereConditions dinámicamente
      const whereConditions: any = {};

      // Agregar condición de folio si existe
      if (folioNormalizado) {
        whereConditions.folio = folioNormalizado;
      }

      // Agregar condición de folioBoleta si existe
      if (folioBoletaNormalizado) {
        whereConditions.folioBoleta = folioBoletaNormalizado;
      }

      // Agregar condición de placa si existe
      if (placaNormalizada) {
        whereConditions.vehiculos_infraccion = {
          placaCapturada: {
            equals: placaNormalizada,
            mode: 'insensitive',
          },
        };
      }

      const infracciones = await this.prisma.infracciones.findMany({
        where: whereConditions,
        select: {
          idInfraccion: true,
          folio: true,
          folioBoleta: true,
          fechaHora: true,
          montoInfraccion: true,
          montoConDescuento: true,
          porcentajeDescuentoAplicado: true,
          fechaLimiteProntoPago: true,
          observacionesGenerales: true,

          tipos_infraccion: {
            select: {
              codigo: true,
              nombre: true,
              descripcion: true,
            },
          },

          estados_adeudo: {
            select: {
              codigo: true,
              nombre: true,
            },
          },

          vehiculos_infraccion: {
            select: {
              placaCapturada: true,
              marcaCapturada: true,
              submarcaCapturada: true,
              colorCapturado: true,
              anioCapturado: true,
            },
          },

          direcciones_infracciones: {
            select: {
              calle: true,
              numeroExterior: true,
              colonia: true,
            },
          },
        },
        orderBy: { fechaHora: 'desc' },
        take: 100,
      });

      if (!infracciones || infracciones.length === 0) {
        const criterios: string[] = [];
        if (folioNormalizado) criterios.push(`folio: ${folioNormalizado}`);
        if (folioBoletaNormalizado) criterios.push(`folioBoleta: ${folioBoletaNormalizado}`);
        if (placaNormalizada) criterios.push(`placa: ${placaNormalizada}`);

        throw new NotFoundException(
          `No se encontraron infracciones con los criterios: ${criterios.join(' y ')}`
        );
      }

      return {
        success: true,
        message: 'Infracciones encontradas exitosamente',
        data: {
          infracciones,
          total: infracciones.length,
          limitado: infracciones.length === 100,
          criteriosBusqueda: {
            ...(folioNormalizado && { folio: folioNormalizado }),
            ...(folioBoletaNormalizado && { folioBoleta: folioBoletaNormalizado }),
            ...(placaNormalizada && { placa: placaNormalizada }),
          },
        },
      };
    } catch (error) {
      console.error('Error en consulta pública de infracciones:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor en la consulta pública de infracciones');
    }
  }

  /**
   * Obtiene todas las estadísticas del dashboard en una sola llamada
   * Incluye KPIs, gráficas, tablas y datos para mapa
   */
  async getDashboardStats(): Promise<DashboardResponse> {
    try {
      // Obtener rangos de fechas para filtros
      const { inicio: hoy, fin: finHoy } = this.getTodayDateRange();
      const hace7Dias = this.getDateDaysAgo(7);

      // Condición reutilizable para filtrar por hoy
      const whereHoy = {
        fechaHora: { gte: hoy, lte: finHoy },
      };

      // ========================================
      // Ejecutar todas las queries en paralelo para mejor rendimiento
      // ========================================
      const [
        // 1. KPIs y datos de hoy
        infraccionesHoy,
        ingresosHoy,
        oficialesActivosData,
        infraccionesHoyData,
        
        // 2. Infracciones últimos 7 días (usando raw query optimizada)
        infraccionesPor7DiasRaw,
        
        // 3. Groupby para tipos y oficiales de hoy
        infraccionesPorTipoData,
        infraccionesPorOficialData,
        
        // 4. Estadísticas de direcciones
        totalDirecciones,
        direccionesConCoordenadas,
        
        // 5. Últimas infracciones para tabla y mapa
        ultimasInfraccionesRaw,
        infraccionesParaMapaRaw,
      ] = await Promise.all([
        // KPIs de hoy
        this.prisma.infracciones.count({ where: whereHoy }),
        this.prisma.infracciones.aggregate({
          where: whereHoy,
          _sum: { montoInfraccion: true },
        }),
        this.prisma.infracciones.groupBy({
          by: ['idOficial'],
          where: whereHoy,
        }),
        this.prisma.infracciones.findMany({
          where: whereHoy,
          select: { fechaHora: true },
        }),

        // Infracciones agrupadas por día (últimos 7 días) usando query raw para mejor performance
        this.prisma.$queryRaw<Array<{ fecha: Date; count: bigint }>>`
          SELECT DATE(fecha_hora) as fecha, COUNT(*)::bigint as count
          FROM infracciones_schema.infracciones
          WHERE fecha_hora >= ${hace7Dias}
          GROUP BY DATE(fecha_hora)
          ORDER BY fecha
        `,

        // Infracciones agrupadas por tipo y por oficial (hoy)
        this.prisma.infracciones.groupBy({
          by: ['idTipoInfraccion'],
          where: whereHoy,
          _count: { idInfraccion: true },
          orderBy: { _count: { idInfraccion: 'desc' } },
          take: 6,
        }),
        this.prisma.infracciones.groupBy({
          by: ['idOficial'],
          where: whereHoy,
          _count: { idInfraccion: true },
          orderBy: { _count: { idInfraccion: 'desc' } },
          take: 8,
        }),

        // Estadísticas de direcciones
        this.prisma.direcciones_infracciones.count(),
        this.prisma.direcciones_infracciones.count({
          where: {
            AND: [
              { latitud: { not: null } },
              { longitud: { not: null } },
            ],
          },
        }),

        // Últimas 10 infracciones con información completa para la tabla del dashboard
        this.prisma.infracciones.findMany({
          orderBy: { fechaHora: 'desc' },
          take: 10,
          include: {
            tipos_infraccion: { select: this.commonSelects.tipoInfraccion },
            contribuyentes: { select: this.commonSelects.contribuyente },
            infractores_no_registrados: { select: this.commonSelects.infractorNoRegistrado },
            estados_adeudo: { select: this.commonSelects.estadoAdeudo },
            direcciones_infracciones: { select: this.commonSelects.direccion },
            oficiales: { select: this.commonSelects.oficial },
          },
        }),
        // Últimas 5 infracciones con coordenadas geográficas para mostrar en el mapa
        this.prisma.infracciones.findMany({
          where: {
            direcciones_infracciones: {
              AND: [
                { latitud: { not: null } },
                { longitud: { not: null } },
              ],
            },
          },
          orderBy: { fechaHora: 'desc' },
          take: 5,
          include: {
            tipos_infraccion: { select: { nombre: true } },
            direcciones_infracciones: {
              select: {
                calle: true,
                numeroExterior: true,
                colonia: true,
                municipio: true,
                estado: true,
                codigoPostal: true,
                latitud: true,
                longitud: true,
              },
            },
          },
        }),
      ]);

      // ========================================
      // Procesamiento y transformación de datos
      // ========================================

      // 1. KPIs
      const kpis: DashboardKpis = {
        infraccionesHoy,
        ingresosHoy: ingresosHoy._sum.montoInfraccion?.toNumber() || 0,
        oficialesActivos: oficialesActivosData.length,
        totalInfraccionesHoy: infraccionesHoy,
      };

      // 2. Infracciones por hora (usando datos ya obtenidos)
      const infraccionesPorHora: InfraccionPorHora[] = Array.from({ length: 24 }, (_, i) => ({
        hora: `${i.toString().padStart(2, '0')}:00`,
        count: 0,
      }));

      infraccionesHoyData.forEach((inf) => {
        infraccionesPorHora[inf.fechaHora.getHours()].count++;
      });

      // 3. Infracciones por día (últimos 7 días)
      // Crear un mapa con los conteos obtenidos de la query
      const diasMap = new Map<string, number>();
      infraccionesPor7DiasRaw.forEach((item) => {
        const fechaStr = new Date(item.fecha).toISOString().split('T')[0];
        diasMap.set(fechaStr, Number(item.count));
      });

      // Generar array con todos los días de la semana, incluyendo días con 0 infracciones
      const infraccionesPorDia: InfraccionPorDia[] = [];
      for (let i = 6; i >= 0; i--) {
        const fecha = new Date();
        fecha.setDate(fecha.getDate() - i);
        const fechaStr = fecha.toISOString().split('T')[0];
        infraccionesPorDia.push({
          date: fechaStr,
          count: diasMap.get(fechaStr) || 0,
        });
      }

      // 4. Obtener nombres de tipos y oficiales en paralelo (solo si hay datos)
      const tipoIds = infraccionesPorTipoData.map((item) => item.idTipoInfraccion).filter(id => id);
      const oficialIds = infraccionesPorOficialData.map((item) => item.idOficial).filter(id => id);

      const [tipos, oficiales] = await Promise.all([
        tipoIds.length > 0 
          ? this.prisma.tipos_infraccion.findMany({
              where: { idTipoInfraccion: { in: tipoIds } },
              select: { idTipoInfraccion: true, nombre: true },
            })
          : Promise.resolve([]),
        oficialIds.length > 0
          ? this.prisma.oficiales.findMany({
              where: { idOficial: { in: oficialIds } },
              select: this.commonSelects.oficial,
            })
          : Promise.resolve([]),
      ]);

      // Mapear resultados
      const tiposMap = new Map<number, string>(tipos.map((t) => [t.idTipoInfraccion, t.nombre] as [number, string]));
      const oficialesMap = new Map<number, string>(
        oficiales.map((o) => [
          o.idOficial,
          `${o.nombre} ${o.apellidoPaterno} ${o.apellidoMaterno}`,
        ] as [number, string])
      );

      const infraccionesPorTipo: InfraccionPorTipo[] = infraccionesPorTipoData.map((item) => ({
        name: (tiposMap.get(item.idTipoInfraccion) || 'Desconocido') as string,
        value: item._count.idInfraccion,
      }));

      const infraccionesPorOficial: InfraccionPorOficial[] = infraccionesPorOficialData.map((item) => ({
        nombre: (oficialesMap.get(item.idOficial) || 'Desconocido') as string,
        count: item._count.idInfraccion,
      }));

      // 5. Estadísticas de direcciones
      const estadisticasDirecciones: EstadisticasDirecciones = {
        total: totalDirecciones,
        porcentajeConCoordenadas: totalDirecciones > 0 
          ? Math.round((direccionesConCoordenadas / totalDirecciones) * 100) 
          : 0,
        sinCoordenadas: totalDirecciones - direccionesConCoordenadas,
      };

      // 6. Mapear últimas infracciones
      // @ts-ignore - TypeScript doesn't recognize Prisma's included relations correctly
      const ultimasInfracciones: UltimaInfraccionDashboard[] = ultimasInfraccionesRaw.map((inf: any) => ({
        idInfraccion: inf.idInfraccion,
        folio: inf.folio,
        folioBoleta: inf.folioBoleta,
        fechaHora: inf.fechaHora,
        montoInfraccion: inf.montoInfraccion?.toNumber() || 0,
        observacionesGenerales: inf.observacionesGenerales,
        idOficial: inf.idOficial,
        idDireccionInfraccion: inf.idDireccionInfraccion,
        idContribuyente: inf.idContribuyente,
        idInfractorNoRegistrado: inf.idInfractorNoRegistrado,
        idTipoInfraccion: inf.idTipoInfraccion,
        idEstado: inf.idEstado,
        tieneMalComportamiento: inf.tieneMalComportamiento || false,
        motivoMalComportamiento: inf.motivoMalComportamiento,
        tipoInfraccion: {
          idTipoInfraccion: inf.tipos_infraccion.idTipoInfraccion,
          codigo: inf.tipos_infraccion.codigo,
          nombre: inf.tipos_infraccion.nombre,
          descripcion: inf.tipos_infraccion.descripcion,
        },
        contribuyentes: inf.contribuyentes ? {
          idContribuyente: inf.contribuyentes.idContribuyente,
          nombre: inf.contribuyentes.nombre || '',
          apellidoPaterno: inf.contribuyentes.apellidoPaterno || '',
          apellidoMaterno: inf.contribuyentes.apellidoMaterno || '',
          rfc: inf.contribuyentes.rfc || '',
        } : null,
        infractores_no_registrados: inf.infractores_no_registrados ? {
          idInfractorNoRegistrado: inf.infractores_no_registrados.idInfractorNoRegistrado,
          nombreCompleto: inf.infractores_no_registrados.nombreCompleto,
        } : null,
        estados_adeudo: {
          idEstado: inf.estados_adeudo.idEstado,
          nombre: inf.estados_adeudo.nombre,
          descripcion: inf.estados_adeudo.descripcion,
        },
        direccion: inf.direcciones_infracciones ? {
          idDireccion: inf.direcciones_infracciones.idDireccionInfraccion,
          calle: inf.direcciones_infracciones.calle,
          numeroExterior: inf.direcciones_infracciones.numeroExterior,
          colonia: inf.direcciones_infracciones.colonia,
          municipio: inf.direcciones_infracciones.municipio,
          estado: inf.direcciones_infracciones.estado,
          codigoPostal: inf.direcciones_infracciones.codigoPostal,
          entreCalle1: inf.direcciones_infracciones.entreCalle1,
          entreCalle2: inf.direcciones_infracciones.entreCalle2,
          referencias: inf.direcciones_infracciones.referencias,
          latitud: inf.direcciones_infracciones.latitud?.toNumber() || null,
          longitud: inf.direcciones_infracciones.longitud?.toNumber() || null,
        } : {
          idDireccion: 0,
          calle: null,
          numeroExterior: null,
          colonia: null,
          municipio: null,
          estado: null,
          codigoPostal: null,
          entreCalle1: null,
          entreCalle2: null,
          referencias: null,
          latitud: null,
          longitud: null,
        },
        oficial: {
          idOficial: inf.oficiales.idOficial,
          nombre: inf.oficiales.nombre,
          apellidoPaterno: inf.oficiales.apellidoPaterno,
          apellidoMaterno: inf.oficiales.apellidoMaterno,
          numeroOficial: inf.oficiales.numeroOficial,
        },
      }));

      // 7. Mapear infracciones para mapa
      // @ts-ignore - TypeScript doesn't recognize Prisma's included relations correctly
      const infraccionesParaMapa: InfraccionParaMapa[] = infraccionesParaMapaRaw
        .filter((inf: any) => inf.direcciones_infracciones?.latitud && inf.direcciones_infracciones?.longitud)
        .map((inf: any) => ({
          id: inf.idInfraccion,
          folio: inf.folio,
          fecha: inf.fechaHora,
          monto: inf.montoInfraccion?.toNumber() || 0,
          tipo: inf.tipos_infraccion.nombre,
          direccion: {
            calle: inf.direcciones_infracciones.calle,
            numeroExterior: inf.direcciones_infracciones.numeroExterior,
            colonia: inf.direcciones_infracciones.colonia,
            municipio: inf.direcciones_infracciones.municipio,
            estado: inf.direcciones_infracciones.estado,
            codigoPostal: inf.direcciones_infracciones.codigoPostal,
            latitud: inf.direcciones_infracciones.latitud.toNumber(),
            longitud: inf.direcciones_infracciones.longitud.toNumber(),
          },
        }));

      // ========================================
      // RESPUESTA FINAL
      // ========================================
      return {
        status: 'success',
        message: 'Estadísticas del dashboard obtenidas exitosamente',
        data: {
          kpis,
          infraccionesPorHora,
          infraccionesPorDia,
          infraccionesPorTipo,
          infraccionesPorOficial,
          estadisticasDirecciones,
          ultimasInfracciones,
          infraccionesParaMapa,
        },
      };
    } catch (error) {
      console.error('Error al obtener estadísticas del dashboard:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener estadísticas del dashboard');
    }
  }
}
