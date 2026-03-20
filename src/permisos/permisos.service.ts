import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreatePermisoDto } from './dto/create-permiso.dto';
import { UpdatePermisoDto } from './dto/update-permiso.dto';
import { FiltrarPermisosDto } from './dto/filtrar-permisos.dto';
import { AsignarPermisoMasivoDto } from './dto/asignar-permiso-masivo.dto';

@Injectable()
export class PermisosService {
  constructor(private prisma: PrismaService) {}

  async create(createPermisoDto: CreatePermisoDto) {
    // Verificar que el rol existe
    const rol = await this.prisma.roles.findUnique({
      where: { id_rol: createPermisoDto.id_rol, activo: true },
    });

    if (!rol) {
      throw new NotFoundException('El rol especificado no existe o está inactivo');
    }

    // Verificar que la acción del módulo existe
    const moduloAccion = await this.prisma.modulo_acciones.findUnique({
      where: { id_modulo_accion: createPermisoDto.id_modulo_accion, activo: true },
      include: { modulos: true },
    });

    if (!moduloAccion) {
      throw new NotFoundException('La acción del módulo especificada no existe o está inactiva');
    }

    // Verificar que no exista ya un permiso para esta combinación rol-acción
    const permisoExistente = await this.prisma.permisos.findFirst({
      where: {
        id_rol: createPermisoDto.id_rol,
        id_modulo_accion: createPermisoDto.id_modulo_accion,
      },
    });

    if (permisoExistente) {
      throw new ConflictException('Ya existe un permiso para esta combinación de rol y acción');
    }

    // Crear el permiso
    const permiso = await this.prisma.permisos.create({
      data: {
        id_rol: createPermisoDto.id_rol,
        id_modulo_accion: createPermisoDto.id_modulo_accion,
        permitido: createPermisoDto.permitido ?? true,
        limitacion_monetaria: createPermisoDto.limitacion_monetaria,
        limitacion_horario: createPermisoDto.limitacion_horario || {},
        limitacion_territorial: createPermisoDto.limitacion_territorial || {},
        requiere_autorizacion: createPermisoDto.requiere_autorizacion ?? false,
        nivel_autorizacion_requerido: createPermisoDto.nivel_autorizacion_requerido,
        condiciones_especiales: createPermisoDto.condiciones_especiales || {},
        activo: createPermisoDto.activo ?? true,
      },
      include: {
        roles: {
          select: {
            id_rol: true,
            codigo: true,
            nombre: true,
            categoria: true,
            departamento: true,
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
      },
    });

    return permiso;
  }

  async findAll(filtros?: FiltrarPermisosDto) {
    const where: any = {};

    if (filtros) {
      if (filtros.id_rol) {
        where.id_rol = filtros.id_rol;
      }

      if (filtros.id_modulo_accion) {
        where.id_modulo_accion = filtros.id_modulo_accion;
      }

      if (filtros.id_modulo) {
        where.moduloAccion = {
          id_modulo: filtros.id_modulo,
        };
      }

      if (filtros.permitido !== undefined) {
        where.permitido = filtros.permitido;
      }

      if (filtros.requiere_autorizacion !== undefined) {
        where.requiere_autorizacion = filtros.requiere_autorizacion;
      }

      if (filtros.nivel_autorizacion_requerido) {
        where.nivel_autorizacion_requerido = filtros.nivel_autorizacion_requerido;
      }

      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }

      if (filtros.categoria_modulo) {
        where.moduloAccion = {
          ...where.moduloAccion,
          modulos: {
            categoria: filtros.categoria_modulo,
          },
        };
      }

      if (filtros.nivel_criticidad) {
        where.moduloAccion = {
          ...where.moduloAccion,
          nivel_criticidad: filtros.nivel_criticidad,
        };
      }
    }

    return this.prisma.permisos.findMany({
      where,
      orderBy: [
        { roles: { nombre: 'asc' } },
        { modulo_acciones: { modulos: { orden_visualizacion: 'asc' } } },
        { modulo_acciones: { orden_visualizacion: 'asc' } },
      ],
      include: {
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
      },
    });
  }

  async findByRol(idRol: number) {
    // Verificar que el rol existe
    const rol = await this.prisma.roles.findUnique({
      where: { id_rol: idRol },
    });

    if (!rol) {
      throw new NotFoundException('Rol no encontrado');
    }

    return this.prisma.permisos.findMany({
      where: {
        id_rol: idRol,
      },
      orderBy: [
        { modulo_acciones: { modulos: { orden_visualizacion: 'asc' } } },
        { modulo_acciones: { orden_visualizacion: 'asc' } },
      ],
      include: {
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
      },
    });
  }

  async findPermisosEfectivosUsuario(idUsuario: number) {
    // Obtener todos los roles activos del usuario con sus permisos
    const usuarioRoles = await this.prisma.usuario_roles.findMany({
      where: {
        id_usuario: idUsuario,
        activo: true,
        OR: [
          { fecha_fin: null },
          { fecha_fin: { gte: new Date() } },
        ],
      },
      include: {
        roles: {
          include: {
            permisos: {
              where: { activo: true },
              include: {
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
              },
            },
          },
        },
      },
    });

    // Consolidar permisos por acción (si hay múltiples roles con permisos sobre la misma acción)
    const permisosConsolidados = new Map();

    usuarioRoles.forEach((usuarioRol) => {
      usuarioRol.roles.permisos.forEach((permiso) => {
        const key = permiso.id_modulo_accion;
        
        if (!permisosConsolidados.has(key)) {
          permisosConsolidados.set(key, {
            ...permiso,
            roles: [usuarioRol.roles],
            prioridad_roles: usuarioRol.prioridad_usuario,
          });
        } else {
          const permisoExistente = permisosConsolidados.get(key);
          
          // Si el nuevo rol tiene mayor prioridad (menor número), usar sus permisos
          if (usuarioRol.prioridad_usuario < permisoExistente.prioridad_rol) {
            permisosConsolidados.set(key, {
              ...permiso,
              roles: [...permisoExistente.roles, usuarioRol.roles],
              prioridad_roles: usuarioRol.prioridad_usuario,
            });
          } else {
            // Solo agregar el rol a la lista
            permisoExistente.roles.push(usuarioRol.roles);
          }
        }
      });
    });

    return Array.from(permisosConsolidados.values());
  }

  async findOne(id: number) {
    const permiso = await this.prisma.permisos.findUnique({
      where: { id_permiso: id },
      include: {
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
        modulo_acciones: {
          include: {
            modulos: {
              select: {
                id_modulo: true,
                codigo: true,
                nombre: true,
                descripcion: true,
                categoria: true,
                icono: true,
              },
            },
          },
        },
      },
    });

    if (!permiso) {
      throw new NotFoundException('Permiso no encontrado');
    }

    return permiso;
  }

  async update(id: number, updatePermisoDto: UpdatePermisoDto) {
    // Verificar que el permiso existe
    const permisoExistente = await this.prisma.permisos.findUnique({
      where: { id_permiso: id },
    });

    if (!permisoExistente) {
      throw new NotFoundException('Permiso no encontrado');
    }

    // Si se actualiza el rol, verificar que existe
    if (updatePermisoDto.id_rol && updatePermisoDto.id_rol !== permisoExistente.id_rol) {
      const rol = await this.prisma.roles.findUnique({
        where: { id_rol: updatePermisoDto.id_rol, activo: true },
      });

      if (!rol) {
        throw new NotFoundException('El rol especificado no existe o está inactivo');
      }
    }

    // Si se actualiza la acción, verificar que existe
    if (updatePermisoDto.id_modulo_accion && updatePermisoDto.id_modulo_accion !== permisoExistente.id_modulo_accion) {
      const moduloAccion = await this.prisma.modulo_acciones.findUnique({
        where: { id_modulo_accion: updatePermisoDto.id_modulo_accion, activo: true },
      });

      if (!moduloAccion) {
        throw new NotFoundException('La acción del módulo especificada no existe o está inactiva');
      }

      // Verificar que no exista ya un permiso para la nueva combinación rol-acción
      const rolId = updatePermisoDto.id_rol || permisoExistente.id_rol;
      const permisoConflicto = await this.prisma.permisos.findFirst({
        where: {
          id_rol: rolId,
          id_modulo_accion: updatePermisoDto.id_modulo_accion,
          id_permiso: { not: id },
        },
      });

      if (permisoConflicto && permisoConflicto.id_permiso !== id) {
        throw new ConflictException('Ya existe un permiso para esta combinación de rol y acción');
      }
    }

    const permiso = await this.prisma.permisos.update({
      where: { id_permiso: id },
      data: {
        ...(updatePermisoDto.id_rol && { id_rol: updatePermisoDto.id_rol }),
        ...(updatePermisoDto.id_modulo_accion && { id_modulo_accion: updatePermisoDto.id_modulo_accion }),
        ...(updatePermisoDto.permitido !== undefined && { permitido: updatePermisoDto.permitido }),
        ...(updatePermisoDto.limitacion_monetaria !== undefined && { limitacion_monetaria: updatePermisoDto.limitacion_monetaria }),
        ...(updatePermisoDto.limitacion_horario !== undefined && { limitacion_horario: updatePermisoDto.limitacion_horario }),
        ...(updatePermisoDto.limitacion_territorial !== undefined && { limitacion_territorial: updatePermisoDto.limitacion_territorial }),
        ...(updatePermisoDto.requiere_autorizacion !== undefined && { requiere_autorizacion: updatePermisoDto.requiere_autorizacion }),
        ...(updatePermisoDto.nivel_autorizacion_requerido !== undefined && { nivel_autorizacion_requerido: updatePermisoDto.nivel_autorizacion_requerido }),
        ...(updatePermisoDto.condiciones_especiales !== undefined && { condiciones_especiales: updatePermisoDto.condiciones_especiales }),
        ...(updatePermisoDto.activo !== undefined && { activo: updatePermisoDto.activo }),
      },
      include: {
        roles: {
          select: {
            id_rol: true,
            codigo: true,
            nombre: true,
            categoria: true,
            departamento: true,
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
      },
    });

    return permiso;
  }

  async remove(id: number) {
    const permiso = await this.prisma.permisos.findUnique({
      where: { id_permiso: id },
    });

    if (!permiso) {
      throw new NotFoundException('Permiso no encontrado');
    }

    // Realizar soft delete
    const permisoEliminado = await this.prisma.permisos.update({
      where: { id_permiso: id },
      data: { activo: false },
    });

    return {
      message: 'Permiso eliminado correctamente',
      permiso: permisoEliminado,
    };
  }

  async asignarMasivo(asignarPermisoMasivoDto: AsignarPermisoMasivoDto) {
    const { id_rol, permisos } = asignarPermisoMasivoDto;

    // Verificar que el rol existe
    const rol = await this.prisma.roles.findUnique({
      where: { id_rol, activo: true },
    });

    if (!rol) {
      throw new NotFoundException('El rol especificado no existe o está inactivo');
    }

    // Verificar que todas las acciones existen
    const accionesIds = permisos.map(p => p.id_modulo_accion);
    const accionesExistentes = await this.prisma.modulo_acciones.findMany({
      where: { id_modulo_accion: { in: accionesIds }, activo: true },
    });

    if (accionesExistentes.length !== permisos.length) {
      throw new BadRequestException('Una o más acciones no existen o están inactivas');
    }

    // Verificar permisos existentes para evitar duplicados
    const permisosExistentes = await this.prisma.permisos.findMany({
      where: {
        id_rol,
        id_modulo_accion: { in: accionesIds },
      },
    });

    const accionesConPermisoExistente = new Set(permisosExistentes.map(p => p.id_modulo_accion));

    // Filtrar solo los permisos nuevos
    const permisosNuevos = permisos.filter(p => !accionesConPermisoExistente.has(p.id_modulo_accion));

    if (permisosNuevos.length === 0) {
      throw new ConflictException('Todos los permisos ya existen para este rol');
    }

    // Crear permisos en transacción
    const transacciones = permisosNuevos.map(permiso =>
      this.prisma.permisos.create({
        data: {
          id_rol,
          id_modulo_accion: permiso.id_modulo_accion,
          permitido: permiso.permitido ?? true,
          limitacion_monetaria: permiso.limitacion_monetaria,
          limitacion_horario: permiso.limitacion_horario || {},
          limitacion_territorial: permiso.limitacion_territorial || {},
          requiere_autorizacion: permiso.requiere_autorizacion ?? false,
          nivel_autorizacion_requerido: permiso.nivel_autorizacion_requerido,
          condiciones_especiales: permiso.condiciones_especiales || {},
          activo: permiso.activo ?? true,
        },
        include: {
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
        },
      })
    );

    const permisosCreados = await this.prisma.$transaction(transacciones);

    return {
      message: `${permisosCreados.length} permisos asignados correctamente`,
      permisos_creados: permisosCreados.length,
      permisos_existentes: permisosExistentes.length,
      permisos: permisosCreados,
    };
  }

  async obtenerMatrizPermisos(filtros?: { categoria?: string; departamento?: string }) {
    const whereRoles: any = { activo: true };
    const whereModulos: any = { activo: true };

    if (filtros?.departamento) {
      whereRoles.departamento = filtros.departamento;
    }

    if (filtros?.categoria) {
      whereModulos.categoria = filtros.categoria;
    }

    // Obtener roles
    const roles = await this.prisma.roles.findMany({
      where: whereRoles,
      orderBy: [{ departamento: 'asc' }, { nombre: 'asc' }],
      select: {
        id_rol: true,
        codigo: true,
        nombre: true,
        departamento: true,
        categoria: true,
      },
    });

    // Obtener módulos y acciones
    const modulos = await this.prisma.modulos.findMany({
      where: whereModulos,
      orderBy: { orden_visualizacion: 'asc' },
      include: {
        modulo_acciones: {
          where: { activo: true },
          orderBy: { orden_visualizacion: 'asc' },
          select: {
            id_modulo_accion: true,
            codigo: true,
            nombre: true,
            nivel_criticidad: true,
            requiere_autorizacion: true,
          },
        },
      },
    });

    // Obtener todos los permisos
    const permisos = await this.prisma.permisos.findMany({
      where: {
        activo: true,
        id_rol: { in: roles.map(r => r.id_rol) },
        modulo_acciones: {
          id_modulo: { in: modulos.map(m => m.id_modulo) },
        },
      },
      select: {
        id_rol: true,
        id_modulo_accion: true,
        permitido: true,
        requiere_autorizacion: true,
        limitacion_monetaria: true,
      },
    });

    // Crear mapa de permisos para acceso rápido
    const mapaPermisos = new Map();
    permisos.forEach(p => {
      mapaPermisos.set(`${p.id_rol}-${p.id_modulo_accion}`, p);
    });

    // Construir matriz
    const matriz = {
      roles,
      modulos: modulos.map(modulo => ({
        ...modulo,
        modulo_acciones: modulo.modulo_acciones.map(accion => ({
          ...accion,
          permisos_por_roles: roles.map(rol => {
            const key = `${rol.id_rol}-${accion.id_modulo_accion}`;
            const permiso = mapaPermisos.get(key);
            return {
              id_rol: rol.id_rol,
              permitido: permiso?.permitido || false,
              requiere_autorizacion: permiso?.requiere_autorizacion || false,
              tiene_limitacion_monetaria: !!permiso?.limitacion_monetaria,
              limitacion_monetaria: permiso?.limitacion_monetaria,
            };
          }),
        })),
      })),
    };

    return matriz;
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.permisos.count();
    const activos = await this.prisma.permisos.count({ where: { activo: true } });
    const permitidos = await this.prisma.permisos.count({ 
      where: { activo: true, permitido: true } 
    });
    const denegados = await this.prisma.permisos.count({ 
      where: { activo: true, permitido: false } 
    });
    const conAutorizacion = await this.prisma.permisos.count({
      where: { activo: true, requiere_autorizacion: true }
    });
    const conLimitacionMonetaria = await this.prisma.permisos.count({
      where: { activo: true, limitacion_monetaria: { not: null } }
    });

    const porRol = await this.prisma.permisos.groupBy({
      by: ['id_rol'],
      where: { activo: true },
      _count: true,
    });

    const porModulo = await this.prisma.permisos.groupBy({
      by: ['id_modulo_accion'],
      where: { activo: true },
      _count: true,
    });

    return {
      total,
      activos,
      inactivos: total - activos,
      permitidos,
      denegados,
      con_autorizacion: conAutorizacion,
      con_limitacion_monetaria: conLimitacionMonetaria,
      distribucion_por_roles: porRol.length,
      distribucion_por_accion: porModulo.length,
    };
  }
}
