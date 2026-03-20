import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { 
  CreateLogActividadDto, 
  UpdateLogActividadDto, 
  FiltrarLogActividadesDto 
} from './dto';

@Injectable()
export class LogActividadesService {
  constructor(private prisma: PrismaService) {}

  async create(createLogActividadDto: CreateLogActividadDto) {
    // Verificar que el usuario existe
    const usuario = await this.prisma.usuarios.findUnique({
      where: { id_usuario: createLogActividadDto.id_usuario },
    });

    if (!usuario) {
      throw new NotFoundException('El usuario especificado no existe');
    }

    // Verificar que el módulo-acción existe
    const moduloAccion = await this.prisma.modulo_acciones.findUnique({
      where: { id_modulo_accion: createLogActividadDto.id_modulo_accion },
    });

    if (!moduloAccion) {
      throw new NotFoundException('La acción del módulo especificada no existe');
    }

    // Verificar sesión si se proporciona
    if (createLogActividadDto.id_sesion) {
      const sesion = await this.prisma.sesiones.findUnique({
        where: { id_sesion: createLogActividadDto.id_sesion },
      });

      if (!sesion) {
        throw new NotFoundException('La sesión especificada no existe');
      }
    }

    // Verificar rol si se proporciona
    if (createLogActividadDto.id_rol_utilizado) {
      const rol = await this.prisma.roles.findUnique({
        where: { id_rol: createLogActividadDto.id_rol_utilizado },
      });

      if (!rol) {
        throw new NotFoundException('El rol especificado no existe');
      }
    }

    return this.prisma.log_actividades.create({
      data: {
        ...createLogActividadDto,
        details: createLogActividadDto.details || createLogActividadDto.contexto_utilizado || {},
        resultado: createLogActividadDto.resultado || 'exitoso',
        requirio_autorizacion: createLogActividadDto.requirio_autorizacion || false,
      },
      include: {
        usuarios: {
          select: {
            id_usuario: true,
            numero_empleado: true,
            nombre: true,
            apellido_paterno: true,
            apellido_materno: true,
          },
        },
        modulo_acciones: {
          include: {
            modulos: {
              select: {
                id_modulo: true,
                codigo: true,
                nombre: true,
                categoria: true,
                icono: true,
              },
            },
          },
        },
        roles: {
          select: {
            id_rol: true,
            codigo: true,
            nombre: true,
            categoria: true,
          },
        },
        sesiones: {
          select: {
            id_sesion: true,
            fecha_inicio: true,
            activa: true,
          },
        },
      },
    });
  }

  async findAll(filtros?: FiltrarLogActividadesDto) {
    const where: any = {};
    const limite = filtros?.limite || 50;
    const pagina = filtros?.pagina || 1;
    const skip = (pagina - 1) * limite;

    // Aplicar filtros
    if (filtros) {
      if (filtros.id_usuario) {
        where.id_usuario = filtros.id_usuario;
      }

      if (filtros.id_sesion) {
        where.id_sesion = filtros.id_sesion;
      }

      if (filtros.id_modulo_accion) {
        where.id_modulo_accion = filtros.id_modulo_accion;
      }

      if (filtros.id_modulo) {
        where.moduloAccion = {
          id_modulo: filtros.id_modulo,
        };
      }

      if (filtros.id_rol_utilizado) {
        where.id_rol_utilizado = filtros.id_rol_utilizado;
      }

      if (filtros.categoria_modulo) {
        where.moduloAccion = {
          ...where.moduloAccion,
          modulos: {
            categoria: filtros.categoria_modulo,
          },
        };
      }

      if (filtros.resultado) {
        where.resultado = filtros.resultado;
      }

      if (filtros.requirio_autorizacion !== undefined) {
        where.requirio_autorizacion = filtros.requirio_autorizacion;
      }

      // Filtro por rango de fechas
      if (filtros.fecha_inicio || filtros.fecha_fin) {
        where.fecha_actividad = {};
        if (filtros.fecha_inicio) {
          where.fecha_actividad.gte = new Date(filtros.fecha_inicio);
        }
        if (filtros.fecha_fin) {
          where.fecha_actividad.lte = new Date(filtros.fecha_fin);
        }
      }

      // Búsqueda de texto
      if (filtros.buscar) {
        where.OR = [
          { descripcion: { contains: filtros.buscar, mode: 'insensitive' } },
          { recurso_afectado: { contains: filtros.buscar, mode: 'insensitive' } },
          { usuarios: { nombre: { contains: filtros.buscar, mode: 'insensitive' } } },
          { usuarios: { apellido_paterno: { contains: filtros.buscar, mode: 'insensitive' } } },
          { modulo_acciones: { nombre: { contains: filtros.buscar, mode: 'insensitive' } } },
          { modulo_acciones: { modulos: { nombre: { contains: filtros.buscar, mode: 'insensitive' } } } },
        ];
      }
    }

    // Configurar ordenamiento
    const orderBy: any = {};
    if (filtros?.orden_por) {
      orderBy[filtros.orden_por] = filtros.direccion || 'desc';
    } else {
      orderBy.fecha_actividad = 'desc';
    }

    const [total, actividades] = await Promise.all([
      this.prisma.log_actividades.count({ where }),
      this.prisma.log_actividades.findMany({
        where,
        take: limite,
        skip,
        orderBy,
        include: {
          usuarios: {
            select: {
              id_usuario: true,
              numero_empleado: true,
              nombre: true,
              apellido_paterno: true,
              apellido_materno: true,
            },
          },
          modulo_acciones: {
            include: {
              modulos: {
                select: {
                  id_modulo: true,
                  codigo: true,
                  nombre: true,
                  categoria: true,
                  icono: true,
                },
              },
            },
          },
          roles: {
            select: {
              id_rol: true,
              codigo: true,
              nombre: true,
              categoria: true,
            },
          },
          sesiones: {
            select: {
              id_sesion: true,
              fecha_inicio: true,
              activa: true,
            },
          },
        },
      }),
    ]);

    return {
      actividades,
      meta: {
        total,
        pagina,
        limite,
        totalPaginas: Math.ceil(total / limite),
      },
    };
  }

  async findOne(id: number) {
    const actividad = await this.prisma.log_actividades.findUnique({
      where: { id_actividad: id },
      include: {
        usuarios: {
          select: {
            id_usuario: true,
            numero_empleado: true,
            nombre: true,
            apellido_paterno: true,
            apellido_materno: true,
            email: true,
          },
        },
        modulo_acciones: {
          include: {
            modulos: {
              select: {
                id_modulo: true,
                codigo: true,
                nombre: true,
                categoria: true,
                icono: true,
                descripcion: true,
              },
            },
          },
        },
        roles: {
          select: {
            id_rol: true,
            codigo: true,
            nombre: true,
            categoria: true,
            departamento: true,
            nivel: true,
          },
        },
        sesiones: {
          select: {
            id_sesion: true,
            fecha_inicio: true,
            fecha_ultima_actividad: true,
            activa: true,
            contexto_actual: true,
          },
        },
      },
    });

    if (!actividad) {
      throw new NotFoundException('Registro de actividad no encontrado');
    }

    return actividad;
  }

  async update(id: number, updateLogActividadDto: UpdateLogActividadDto) {
    const actividadExistente = await this.prisma.log_actividades.findUnique({
      where: { id_actividad: id },
    });

    if (!actividadExistente) {
      throw new NotFoundException('Registro de actividad no encontrado');
    }

    // Verificar sesión si se proporciona
    if (updateLogActividadDto.id_sesion) {
      const sesion = await this.prisma.sesiones.findUnique({
        where: { id_sesion: updateLogActividadDto.id_sesion },
      });

      if (!sesion) {
        throw new NotFoundException('La sesión especificada no existe');
      }
    }

    // Verificar rol si se proporciona
    if (updateLogActividadDto.id_rol_utilizado) {
      const rol = await this.prisma.roles.findUnique({
        where: { id_rol: updateLogActividadDto.id_rol_utilizado },
      });

      if (!rol) {
        throw new NotFoundException('El rol especificado no existe');
      }
    }

    return this.prisma.log_actividades.update({
      where: { id_actividad: id },
      data: updateLogActividadDto,
      include: {
        usuarios: {
          select: {
            id_usuario: true,
            numero_empleado: true,
            nombre: true,
            apellido_paterno: true,
            apellido_materno: true,
          },
        },
        modulo_acciones: {
          include: {
            modulos: {
              select: {
                id_modulo: true,
                codigo: true,
                nombre: true,
                categoria: true,
                icono: true,
              },
            },
          },
        },
        roles: {
          select: {
            id_rol: true,
            codigo: true,
            nombre: true,
            categoria: true,
          },
        },
        sesiones: {
          select: {
            id_sesion: true,
            fecha_inicio: true,
            activa: true,
          },
        },
      },
    });
  }

  async remove(id: number) {
    const actividadExistente = await this.prisma.log_actividades.findUnique({
      where: { id_actividad: id },
    });

    if (!actividadExistente) {
      throw new NotFoundException('Registro de actividad no encontrado');
    }

    await this.prisma.log_actividades.delete({
      where: { id_actividad: id },
    });

    return {
      message: 'Registro de actividad eliminado correctamente',
      id_actividad: id,
    };
  }

  // Métodos de utilidad para el sistema de auditoría
  async registrarActividad(
    id_usuario: number,
    id_modulo_accion: number,
    descripcion: string,
    opciones?: {
      id_sesion?: number;
      id_rol_utilizado?: number;
      contexto_utilizado?: any;
      recurso_afectado?: string;
      monto_afectado?: number;
      resultado?: string;
      requirio_autorizacion?: boolean;
      autorizado_por?: string;
    }
  ) {
    return this.create({
      id_usuario,
      id_modulo_accion,
      action: 'generic_activity', // Campo requerido
      descripcion,
      details: opciones?.contexto_utilizado,
      ...opciones,
    });
  }

  /**
   * Método específico para crear logs desde el interceptor automático
   * Este método es más flexible y maneja casos donde no tenemos módulo-acción específico
   */
  async createLogFromInterceptor(data: {
    id_usuario: number;
    action: string;
    descripcion: string;
    monto_afectado?: number | null;
    resultado?: string;
    details?: any;
    is_suspicious?: boolean;
    ip_address?: string;
    user_agent?: string;
    customer_name?: string;
    ticket_number?: string;
    payment_method?: string;
    workstation?: string;
    duration_ms?: number;
    response_code?: string;
    recurso_afectado?: string;
    requirio_autorizacion?: boolean;
    id_sesion?: number;
    id_rol_utilizado?: number;
  }) {
    try {
      // Buscar o crear un módulo-acción genérico para la acción
      let moduloAccion = await this.findOrCreateGenericModuloAccion(data.action);

      // Crear el log con los campos disponibles (versión simplificada por compatibilidad)
      return await this.prisma.log_actividades.create({
        data: {
          id_usuario: data.id_usuario,
          id_modulo_accion: moduloAccion.id_modulo_accion,
          descripcion: `${data.action}: ${data.descripcion}`, // Incluir action en descripción por ahora
          action: data.action, // Campo requerido
          monto_afectado: data.monto_afectado || undefined,
          resultado: data.resultado || 'exitoso',
          // Incluir todos los datos nuevos en el campo details por ahora
          details: {
            ...data.details,
            action: data.action,
            is_suspicious: data.is_suspicious,
            ip_address: data.ip_address,
            user_agent: data.user_agent,
            customer_name: data.customer_name,
            ticket_number: data.ticket_number,
            payment_method: data.payment_method,
            workstation: data.workstation,
            duration_ms: data.duration_ms,
            response_code: data.response_code,
          },
          recurso_afectado: data.recurso_afectado,
          requirio_autorizacion: data.requirio_autorizacion || false,
          id_sesion: data.id_sesion,
          id_rol_utilizado: data.id_rol_utilizado,
          fecha_actividad: new Date(),
        },
      });
    } catch (error) {
      console.error('Error creando log desde interceptor:', error);
      // No lanzar error para no afectar la aplicación principal
      return null;
    }
  }

  /**
   * Busca o crea un módulo-acción genérico para una acción específica
   */
  private async findOrCreateGenericModuloAccion(action: string) {
    // Primero buscar si ya existe
    const existing = await this.prisma.modulo_acciones.findFirst({
      where: {
        codigo: action.toUpperCase(),
      },
    });

    if (existing) {
      return existing;
    }

    // Si no existe, buscar o crear módulo genérico
    let genericModule = await this.prisma.modulos.findFirst({
      where: {
        codigo: 'GENERIC_ACTIVITIES',
      },
    });

    if (!genericModule) {
      genericModule = await this.prisma.modulos.create({
        data: {
          codigo: 'GENERIC_ACTIVITIES',
          nombre: 'Actividades Genéricas',
          descripcion: 'Módulo para actividades automáticas del sistema',
          categoria: 'sistema',
          activo: true,
          path: '/generic',
        },
      });
    }

    // Crear la acción específica
    return await this.prisma.modulo_acciones.create({
      data: {
        id_modulo: genericModule.id_modulo,
        codigo: action.toUpperCase(),
        nombre: this.getActionDisplayName(action),
        descripcion: `Acción automática: ${action}`,
        activo: true,
      },
    });
  }

  /**
   * Convierte el código de acción en un nombre legible
   */
  private getActionDisplayName(action: string): string {
    const actionMap: { [key: string]: string } = {
      'create_payment': 'Crear Pago',
      'login': 'Inicio de Sesión',
      'logout': 'Cierre de Sesión',
      'cashier_payment': 'Pago en Caja',
      'cash_register_open': 'Apertura de Caja',
      'cash_register_close': 'Cierre de Caja',
      'successful_login': 'Login Exitoso',
      'failed_login': 'Login Fallido',
      'customer_service_completed': 'Atención al Cliente',
      'payment_error': 'Error en Pago',
    };

    return actionMap[action] || action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  async obtenerEstadisticas(filtros?: { 
    fecha_inicio?: string; 
    fecha_fin?: string; 
    id_usuario?: number; 
    categoria_modulo?: string; 
  }) {
    const where: any = {};

    if (filtros) {
      if (filtros.id_usuario) {
        where.id_usuario = filtros.id_usuario;
      }

      if (filtros.categoria_modulo) {
        where.moduloAccion = {
          modulos: {
            categoria: filtros.categoria_modulo,
          },
        };
      }

      if (filtros.fecha_inicio || filtros.fecha_fin) {
        where.fecha_actividad = {};
        if (filtros.fecha_inicio) {
          where.fecha_actividad.gte = new Date(filtros.fecha_inicio);
        }
        if (filtros.fecha_fin) {
          where.fecha_actividad.lte = new Date(filtros.fecha_fin);
        }
      }
    }

    const [
      totalActividades,
      actividadesExitosas,
      actividadesConError,
      actividadesConAutorizacion,
      actividadesPorResultado,
      actividadesPorModulo,
      actividadesPorUsuario,
      actividadesPorDia,
    ] = await Promise.all([
      this.prisma.log_actividades.count({ where }),
      this.prisma.log_actividades.count({
        where: { ...where, resultado: 'exitoso' },
      }),
      this.prisma.log_actividades.count({
        where: { ...where, resultado: { not: 'exitoso' } },
      }),
      this.prisma.log_actividades.count({
        where: { ...where, requirio_autorizacion: true },
      }),
      this.prisma.log_actividades.groupBy({
        by: ['resultado'],
        where,
        _count: true,
      }),
      this.prisma.log_actividades.groupBy({
        by: ['id_modulo_accion'],
        where,
        _count: true,
        take: 10,
        orderBy: { _count: { id_modulo_accion: 'desc' } },
      }),
      this.prisma.log_actividades.groupBy({
        by: ['id_usuario'],
        where,
        _count: true,
        take: 10,
        orderBy: { _count: { id_usuario: 'desc' } },
      }),
      this.prisma.$queryRaw`
        SELECT DATE(fecha_actividad) as fecha, COUNT(*)::integer as count
        FROM "tepic_municipal"."log_actividades"
        ${filtros ? this.buildWhereClause(where) : ''}
        GROUP BY DATE(fecha_actividad)
        ORDER BY fecha DESC
        LIMIT 30
      `,
    ]);

    return {
      resumen: {
        total: totalActividades,
        exitosas: actividadesExitosas,
        conError: actividadesConError,
        conAutorizacion: actividadesConAutorizacion,
        porcentajeExito: totalActividades > 0 ? Math.round((actividadesExitosas / totalActividades) * 100) : 0,
      },
      distribucion: {
        porResultado: actividadesPorResultado,
        pormodulos: actividadesPorModulo,
        porusuarios: actividadesPorUsuario,
        porDia: actividadesPorDia,
      },
    };
  }

  private buildWhereClause(where: any): string {
    // Implementación simplificada para el query raw
    // En un caso real, se debería construir dinámicamente
    return '';
  }

  async obtenerActividadesRecientes(limite: number = 10, id_usuario?: number) {
    const where: any = {};
    if (id_usuario) {
      where.id_usuario = id_usuario;
    }

    return this.prisma.log_actividades.findMany({
      where,
      take: limite,
      orderBy: { fecha_actividad: 'desc' },
      include: {
        usuarios: {
          select: {
            nombre: true,
            apellido_paterno: true,
            apellido_materno: true,
          },
        },
        modulo_acciones: {
          select: {
            nombre: true,
            codigo: true,
          },
        },
      },
    });
  }

  async obtenerActividadesPorPeriodo(
    periodo: 'hoy' | 'semana' | 'mes' | 'año',
    id_usuario?: number
  ) {
    const where: any = {};
    const ahora = new Date();
    
    if (id_usuario) {
      where.id_usuario = id_usuario;
    }

    switch (periodo) {
      case 'hoy':
        where.fecha_actividad = {
          gte: new Date(ahora.setHours(0, 0, 0, 0)),
          lt: new Date(ahora.setHours(23, 59, 59, 999)),
        };
        break;
      case 'semana':
        const inicioSemana = new Date(ahora);
        inicioSemana.setDate(ahora.getDate() - ahora.getDay());
        inicioSemana.setHours(0, 0, 0, 0);
        where.fecha_actividad = {
          gte: inicioSemana,
        };
        break;
      case 'mes':
        where.fecha_actividad = {
          gte: new Date(ahora.getFullYear(), ahora.getMonth(), 1),
        };
        break;
      case 'año':
        where.fecha_actividad = {
          gte: new Date(ahora.getFullYear(), 0, 1),
        };
        break;
    }

    return this.prisma.log_actividades.findMany({
      where,
      orderBy: { fecha_actividad: 'desc' },
      include: {
        usuarios: {
          select: {
            nombre: true,
            apellido_paterno: true,
            apellido_materno: true,
          },
        },
        modulo_acciones: {
          include: {
            modulos: {
              select: {
                nombre: true,
                categoria: true,
                icono: true,
              },
            },
          },
        },
        roles: {
          select: {
            nombre: true,
            categoria: true,
          },
        },
      },
    });
  }
}
