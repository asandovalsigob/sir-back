import { Injectable, NotFoundException, ConflictException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { FiltrarUsuariosDto, AsignarRolDto, CambiarPasswordDto } from './dto/usuario-extra.dto';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class UsuariosService {
  constructor(private prisma: PrismaService) {}

  // Generar JWT secret único para cada usuario
  private generateJwtSecret(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  async create(createUsuarioDto: CreateUsuarioDto) {
    // Verificar que el nombre de usuario no exista
    const existingUser = await this.prisma.usuarios.findUnique({
      where: { nombre_usuario: createUsuarioDto.nombre_usuario },
    });

    if (existingUser) {
      throw new ConflictException('Ya existe un usuario con este nombre de usuario');
    }

    // Generar email si no viene en el request
    const email = createUsuarioDto.email || `${createUsuarioDto.nombre_usuario}@email.com`;

    // Verificar que el email no exista
    const existingEmail = await this.prisma.usuarios.findUnique({
      where: { email },
    });

    if (existingEmail) {
      throw new ConflictException('Ya existe un usuario con este email');
    }

    // Verificar número de empleado si se proporciona
    if (createUsuarioDto.numero_empleado) {
      const existingEmpleado = await this.prisma.usuarios.findUnique({
        where: { numero_empleado: createUsuarioDto.numero_empleado },
      });

      if (existingEmpleado) {
        throw new ConflictException('Ya existe un usuario con este número de empleado');
      }
    }

    // Verificar CURP si se proporciona
    if (createUsuarioDto.curp) {
      const existingCurp = await this.prisma.usuarios.findUnique({
        where: { curp: createUsuarioDto.curp },
      });

      if (existingCurp) {
        throw new ConflictException('Ya existe un usuario con este CURP');
      }
    }

    // Verificar que la empresa existe
    const empresa = await this.prisma.empresas.findUnique({
      where: { id_empresa: createUsuarioDto.id_empresa },
    });

    if (!empresa) {
      throw new NotFoundException('La empresa especificada no existe');
    }

    // Verificar que el horario base existe
    const horario = await this.prisma.horarios.findUnique({
      where: { id_horario: createUsuarioDto.id_horario_base },
    });

    if (!horario) {
      throw new NotFoundException('El horario base especificado no existe');
    }

    // Verificar rol por defecto si se proporciona
    if (createUsuarioDto.id_rol_por_defecto) {
      const rol = await this.prisma.roles.findUnique({
        where: { id_rol: createUsuarioDto.id_rol_por_defecto },
      });

      if (!rol) {
        throw new NotFoundException('El rol por defecto especificado no existe');
      }
    }

    // Verificar que todos los roles en el array existen
    if (createUsuarioDto.roles && createUsuarioDto.roles.length > 0) {
      const roleIds = createUsuarioDto.roles.map(rol => rol.id_rol);
      const existingRoles = await this.prisma.roles.findMany({
        where: { 
          id_rol: { in: roleIds },
          activo: true 
        },
      });

      if (existingRoles.length !== roleIds.length) {
        const foundIds = existingRoles.map(r => r.id_rol);
        const missingIds = roleIds.filter(id => !foundIds.includes(id));
        throw new NotFoundException(`Los siguientes roles no existen o están inactivos: ${missingIds.join(', ')}`);
      }

      // Verificar horarios específicos si se proporcionan
      const horariosEspecificos = createUsuarioDto.roles
        .filter(rol => rol.id_horario_especifico)
        .map(rol => rol.id_horario_especifico!);

      if (horariosEspecificos.length > 0) {
        const existingHorarios = await this.prisma.horarios.findMany({
          where: { 
            id_horario: { in: horariosEspecificos },
            activo: true 
          },
        });

        if (existingHorarios.length !== horariosEspecificos.length) {
          const foundHorarioIds = existingHorarios.map(h => h.id_horario);
          const missingHorarioIds = horariosEspecificos.filter(id => !foundHorarioIds.includes(id));
          throw new NotFoundException(`Los siguientes horarios específicos no existen o están inactivos: ${missingHorarioIds.join(', ')}`);
        }
      }
    }

    // Hash de la contraseña
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(createUsuarioDto.password, saltRounds);

    // Procesar fecha de ingreso si se proporciona
    let fechaIngreso: Date | undefined;
    if (createUsuarioDto.fecha_ingreso) {
      if (typeof createUsuarioDto.fecha_ingreso === 'string') {
        fechaIngreso = new Date(createUsuarioDto.fecha_ingreso);
      } else {
        fechaIngreso = createUsuarioDto.fecha_ingreso as any;
      }
    }

    // Usar una transacción para crear el usuario y sus roles
    const resultado = await this.prisma.$transaction(async (prisma) => {
      // Crear el usuario
      const usuario = await prisma.usuarios.create({
        data: {
          id_empresa: createUsuarioDto.id_empresa,
          numero_empleado: createUsuarioDto.numero_empleado,
          nombre_usuario: createUsuarioDto.nombre_usuario,
          email: email,
          password_hash: hashedPassword,
          nombre: createUsuarioDto.nombre,
          apellido_paterno: createUsuarioDto.apellido_paterno,
          apellido_materno: createUsuarioDto.apellido_materno,
          curp: createUsuarioDto.curp,
          rfc: createUsuarioDto.rfc,
          departamento: createUsuarioDto.departamento,
          puesto: createUsuarioDto.puesto,
          nivel: createUsuarioDto.nivel,
          fecha_ingreso: fechaIngreso,
          id_horario_base: createUsuarioDto.id_horario_base,
          id_rol_por_defecto: createUsuarioDto.id_rol_por_defecto,
          telefono: createUsuarioDto.telefono,
          celular: createUsuarioDto.celular,
          extension: createUsuarioDto.extension,
          activo: createUsuarioDto.activo ?? true,
          jwt_secret: this.generateJwtSecret(),
        },
      });

      // Crear las relaciones de roles si se proporcionan
      if (createUsuarioDto.roles && createUsuarioDto.roles.length > 0) {
        for (const rolDto of createUsuarioDto.roles) {
          // Procesar fechas para cada rol
          let fechaInicioroles: Date;
          let fechaFinroles: Date | undefined;

          if (rolDto.fecha_inicio) {
            fechaInicioroles = typeof rolDto.fecha_inicio === 'string' 
              ? new Date(rolDto.fecha_inicio) 
              : rolDto.fecha_inicio as any;
          } else {
            fechaInicioroles = new Date(); // Fecha actual por defecto
          }

          if (rolDto.fecha_fin) {
            fechaFinroles = typeof rolDto.fecha_fin === 'string' 
              ? new Date(rolDto.fecha_fin) 
              : rolDto.fecha_fin as any;
          }

          await prisma.usuario_roles.create({
            data: {
              id_usuario: usuario.id_usuario,
              id_rol: rolDto.id_rol,
              prioridad_usuario: rolDto.prioridad_usuario ?? 1,
              es_rol_principal: rolDto.es_rol_principal ?? false,
              id_horario_especifico: rolDto.id_horario_especifico,
              contexto_especifico: rolDto.contexto_especifico || {},
              fecha_inicio: fechaInicioroles,
              fecha_fin: fechaFinroles,
              limites_personalizados: rolDto.limites_personalizados || {},
              activo: rolDto.activo ?? true,
            },
          });
        }
      }

      // Obtener el usuario completo con todas sus relaciones
      const usuarioCompleto = await prisma.usuarios.findUnique({
        where: { id_usuario: usuario.id_usuario },
        include: {
          horarios: {
            select: {
              id_horario: true,
              codigo: true,
              nombre: true,
              descripcion: true,
            },
          },
          roles: {
            select: {
              id_rol: true,
              codigo: true,
              nombre: true,
              descripcion: true,
            },
          },
          usuario_roles: {
            include: {
              roles: {
                select: {
                  id_rol: true,
                  codigo: true,
                  nombre: true,
                  descripcion: true,
                },
              },
              horarios: {
                select: {
                  id_horario: true,
                  codigo: true,
                  nombre: true,
                },
              },
            },
          },
        },
      });

      return usuarioCompleto;
    });

    // Excluir password_hash y jwt_secret de la respuesta
    const { password_hash, jwt_secret, ...usuarioSinPassword } = resultado!;
    return usuarioSinPassword;
  }

  async findAll(filtros?: FiltrarUsuariosDto) {
    const where: any = {};
    let page = 1;
    let pageSize = 20;

    if (filtros) {
      if (filtros.id_empresa) where.id_empresa = filtros.id_empresa;
      if (filtros.departamento) where.departamento = filtros.departamento;
      if (filtros.puesto) where.puesto = filtros.puesto;
      if (filtros.nivel) where.nivel = filtros.nivel;
      if (filtros.activo !== undefined) where.activo = filtros.activo;
      if (filtros.email) where.email = { contains: filtros.email, mode: 'insensitive' };
      if (filtros.numero_empleado) where.numero_empleado = { contains: filtros.numero_empleado, mode: 'insensitive' };
      if (filtros.nombre) {
        where.OR = [
          { nombre: { contains: filtros.nombre, mode: 'insensitive' } },
          { apellido_paterno: { contains: filtros.nombre, mode: 'insensitive' } },
          { apellido_materno: { contains: filtros.nombre, mode: 'insensitive' } },
        ];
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

    const [usuarios, total] = await Promise.all([
      this.prisma.usuarios.findMany({
        where,
        orderBy: [
          { apellido_paterno: 'asc' },
          { apellido_materno: 'asc' },
          { nombre: 'asc' }
        ],
        include: {
          horarios: {
            select: {
              id_horario: true,
              codigo: true,
              nombre: true,
            },
          },
          roles: {
            select: {
              id_rol: true,
              codigo: true,
              nombre: true,
              categoria: true,
              nivel: true,
            },
          },
          _count: {
            select: {
              usuario_roles: { where: { activo: true } },
              sesiones: { where: { activa: true } },
            },
          },
        },
        skip,
        take,
      }),
      this.prisma.usuarios.count({ where }),
    ]);

    const totalPages = Math.ceil(total / pageSize);

    // Excluir campos sensibles
    const data = usuarios.map(usuario => {
      const { password_hash, jwt_secret, ...usuarioSinPassword } = usuario;
      return usuarioSinPassword;
    });

    return {
      data,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  async findOne(id: number) {
    const usuario = await this.prisma.usuarios.findUnique({
      where: { id_usuario: id },
      include: {
        horarios: true,
        roles: true,
        usuario_roles: {
          where: { activo: true },
          include: {
            roles: {
              select: {
                id_rol: true,
                codigo: true,
                nombre: true,
                categoria: true,
                nivel: true,
                departamento: true,
              },
            },
            horarios: {
              select: {
                id_horario: true,
                codigo: true,
                nombre: true,
              },
            },
          },
          orderBy: { prioridad_usuario: 'asc' },
        },
        sesiones: {
          where: { activa: true },
          select: {
            id_sesion: true,
            fecha_inicio: true,
            fecha_ultima_actividad: true,
            roles: {
              select: {
                codigo: true,
                nombre: true,
              },
            },
          },
          orderBy: { fecha_inicio: 'desc' },
          take: 5,
        },
        _count: {
          select: {
            usuario_roles: { where: { activo: true } },
            sesiones: { where: { activa: true } },
            log_actividades: true,
          },
        },
      },
    });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Excluir campos sensibles
    const { password_hash, jwt_secret, ...usuarioSinPassword } = usuario;
    return usuarioSinPassword;
  }

  async update(id: number, updateUsuarioDto: UpdateUsuarioDto) {
    // Verificar que el usuario existe
    const usuarioExistente = await this.prisma.usuarios.findUnique({
      where: { id_usuario: id },
    });

    if (!usuarioExistente) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Verificar nombre de usuario único
    if (updateUsuarioDto.nombre_usuario && updateUsuarioDto.nombre_usuario !== usuarioExistente.nombre_usuario) {
      const existingUser = await this.prisma.usuarios.findUnique({
        where: { nombre_usuario: updateUsuarioDto.nombre_usuario },
      });

      if (existingUser) {
        throw new ConflictException('Ya existe un usuario con este nombre de usuario');
      }
    }

    // Verificar email único
    if (updateUsuarioDto.email && updateUsuarioDto.email !== usuarioExistente.email) {
      const existingEmail = await this.prisma.usuarios.findUnique({
        where: { email: updateUsuarioDto.email },
      });

      if (existingEmail) {
        throw new ConflictException('Ya existe un usuario con este email');
      }
    }

    // Verificar número de empleado único
    if (updateUsuarioDto.numero_empleado && updateUsuarioDto.numero_empleado !== usuarioExistente.numero_empleado) {
      const existingEmpleado = await this.prisma.usuarios.findUnique({
        where: { numero_empleado: updateUsuarioDto.numero_empleado },
      });

      if (existingEmpleado) {
        throw new ConflictException('Ya existe un usuario con este número de empleado');
      }
    }

    // Verificar CURP único
    if (updateUsuarioDto.curp && updateUsuarioDto.curp !== usuarioExistente.curp) {
      const existingCurp = await this.prisma.usuarios.findUnique({
        where: { curp: updateUsuarioDto.curp },
      });

      if (existingCurp) {
        throw new ConflictException('Ya existe un usuario con este CURP');
      }
    }

    // Verificar horario base si se proporciona
    if (updateUsuarioDto.id_horario_base) {
      const horario = await this.prisma.horarios.findUnique({
        where: { id_horario: updateUsuarioDto.id_horario_base },
      });

      if (!horario) {
        throw new NotFoundException('El horario base especificado no existe');
      }
    }

    // Verificar rol por defecto si se proporciona
    if (updateUsuarioDto.id_rol_por_defecto) {
      const rol = await this.prisma.roles.findUnique({
        where: { id_rol: updateUsuarioDto.id_rol_por_defecto },
      });

      if (!rol) {
        throw new NotFoundException('El rol por defecto especificado no existe');
      }
    }

    // Verificar roles si se proporcionan
    if (updateUsuarioDto.roles && updateUsuarioDto.roles.length > 0) {
      const rolesIds = updateUsuarioDto.roles.map(r => r.id_rol);
      const rolesExistentes = await this.prisma.roles.findMany({
        where: { id_rol: { in: rolesIds } },
      });

      if (rolesExistentes.length !== rolesIds.length) {
        throw new NotFoundException('Uno o más roles especificados no existen');
      }
    }

    return await this.prisma.$transaction(async (prisma) => {
      // Procesar fecha de ingreso si se proporciona
      let fechaIngreso: Date | undefined;
      if (updateUsuarioDto.fecha_ingreso) {
        if (typeof updateUsuarioDto.fecha_ingreso === 'string') {
          fechaIngreso = new Date(updateUsuarioDto.fecha_ingreso);
        } else {
          fechaIngreso = updateUsuarioDto.fecha_ingreso as any;
        }
      }

      // Preparar datos para actualización del usuario
      const updateData: any = {
        ...(updateUsuarioDto.id_empresa && { id_empresa: updateUsuarioDto.id_empresa }),
        ...(updateUsuarioDto.numero_empleado !== undefined && { numero_empleado: updateUsuarioDto.numero_empleado }),
        ...(updateUsuarioDto.nombre_usuario && { nombre_usuario: updateUsuarioDto.nombre_usuario }),
        ...(updateUsuarioDto.email && { email: updateUsuarioDto.email }),
        ...(updateUsuarioDto.nombre && { nombre: updateUsuarioDto.nombre }),
        ...(updateUsuarioDto.apellido_paterno && { apellido_paterno: updateUsuarioDto.apellido_paterno }),
        ...(updateUsuarioDto.apellido_materno !== undefined && { apellido_materno: updateUsuarioDto.apellido_materno }),
        ...(updateUsuarioDto.curp !== undefined && { curp: updateUsuarioDto.curp }),
        ...(updateUsuarioDto.rfc !== undefined && { rfc: updateUsuarioDto.rfc }),
        ...(updateUsuarioDto.departamento !== undefined && { departamento: updateUsuarioDto.departamento }),
        ...(updateUsuarioDto.puesto !== undefined && { puesto: updateUsuarioDto.puesto }),
        ...(updateUsuarioDto.nivel !== undefined && { nivel: updateUsuarioDto.nivel }),
        ...(fechaIngreso && { fecha_ingreso: fechaIngreso }),
        ...(updateUsuarioDto.id_horario_base && { id_horario_base: updateUsuarioDto.id_horario_base }),
        ...(updateUsuarioDto.id_rol_por_defecto !== undefined && { id_rol_por_defecto: updateUsuarioDto.id_rol_por_defecto }),
        ...(updateUsuarioDto.telefono !== undefined && { telefono: updateUsuarioDto.telefono }),
        ...(updateUsuarioDto.celular !== undefined && { celular: updateUsuarioDto.celular }),
        ...(updateUsuarioDto.extension !== undefined && { extension: updateUsuarioDto.extension }),
        ...(updateUsuarioDto.activo !== undefined && { activo: updateUsuarioDto.activo }),
      };

      // Manejar actualización de contraseña por separado
      if (updateUsuarioDto.password) {
        const saltRounds = 10;
        updateData.password_hash = await bcrypt.hash(updateUsuarioDto.password, saltRounds);
      }

      // Actualizar el usuario
      const usuario = await prisma.usuarios.update({
        where: { id_usuario: id },
        data: updateData,
      });

      // Manejar actualización de roles si se proporcionan
      if (updateUsuarioDto.roles) {
        // Desactivar roles existentes
        await prisma.usuario_roles.updateMany({
          where: { id_usuario: id },
          data: { activo: false },
        });

        // Crear nuevos roles
        for (const rolData of updateUsuarioDto.roles) {
          let fechaInicioroles: Date | undefined;
          let fechaFinroles: Date | undefined;

          if (rolData.fecha_inicio) {
            fechaInicioroles = typeof rolData.fecha_inicio === 'string' 
              ? new Date(rolData.fecha_inicio) 
              : rolData.fecha_inicio as any;
          }

          if (rolData.fecha_fin) {
            fechaFinroles = typeof rolData.fecha_fin === 'string' 
              ? new Date(rolData.fecha_fin) 
              : rolData.fecha_fin as any;
          }

          await prisma.usuario_roles.create({
            data: {
              id_usuario: usuario.id_usuario,
              id_rol: rolData.id_rol,
              prioridad_usuario: rolData.prioridad_usuario || 1,
              es_rol_principal: rolData.es_rol_principal || false,
              id_horario_especifico: rolData.id_horario_especifico,
              contexto_especifico: rolData.contexto_especifico || {},
              fecha_inicio: fechaInicioroles || new Date(),
              fecha_fin: fechaFinroles,
              limites_personalizados: rolData.limites_personalizados || {},
              activo: rolData.activo ?? true,
            },
          });
        }
      }

      // Obtener el usuario completo con todas sus relaciones
      const usuarioCompleto = await prisma.usuarios.findUnique({
        where: { id_usuario: usuario.id_usuario },
        include: {
          horarios: {
            select: {
              id_horario: true,
              codigo: true,
              nombre: true,
              descripcion: true,
            },
          },
          roles: {
            select: {
              id_rol: true,
              codigo: true,
              nombre: true,
              descripcion: true,
            },
          },
          usuario_roles: {
            where: { activo: true },
            include: {
              roles: {
                select: {
                  id_rol: true,
                  codigo: true,
                  nombre: true,
                  descripcion: true,
                },
              },
              horarios: {
                select: {
                  id_horario: true,
                  codigo: true,
                  nombre: true,
                },
              },
            },
          },
        },
      });

      return usuarioCompleto;
    });
  }

  async remove(id: number) {
    const usuario = await this.prisma.usuarios.findUnique({
      where: { id_usuario: id },
      include: {
        _count: {
          select: {
            sesiones: { where: { activa: true } },
            log_actividades: true,
          },
        },
      },
    });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Verificar si tiene sesiones activas
    if (usuario._count.sesiones > 0) {
      throw new ConflictException(
        'No se puede eliminar el usuario porque tiene sesiones activas'
      );
    }

    // Realizar soft delete
    const usuarioEliminado = await this.prisma.usuarios.update({
      where: { id_usuario: id },
      data: { activo: false },
    });

    return {
      message: 'Usuario eliminado correctamente',
      usuario: {
        id_usuario: usuarioEliminado.id_usuario,
        nombre_usuario: usuarioEliminado.nombre_usuario,
        nombre: usuarioEliminado.nombre,
        apellido_paterno: usuarioEliminado.apellido_paterno,
        activo: usuarioEliminado.activo,
      },
    };
  }

  async asignarRol(usuarioId: number, asignarRolDto: AsignarRolDto) {
    // Verificar que el usuario existe
    const usuario = await this.prisma.usuarios.findUnique({
      where: { id_usuario: usuarioId },
    });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Verificar que el rol existe
    const rol = await this.prisma.roles.findUnique({
      where: { id_rol: asignarRolDto.id_rol },
    });

    if (!rol) {
      throw new NotFoundException('Rol no encontrado');
    }

    // Verificar si ya tiene este rol asignado y activo
    const rolExistente = await this.prisma.usuario_roles.findFirst({
      where: {
        id_usuario: usuarioId,
        id_rol: asignarRolDto.id_rol,
        activo: true,
      },
    });

    if (rolExistente) {
      throw new ConflictException('El usuario ya tiene este rol asignado');
    }

    // Si es rol principal, desactivar otros roles principales
    if (asignarRolDto.es_rol_principal) {
      await this.prisma.usuario_roles.updateMany({
        where: {
          id_usuario: usuarioId,
          es_rol_principal: true,
          activo: true,
        },
        data: { es_rol_principal: false },
      });
    }

    // Crear la asignación de rol (Prisma generará automáticamente el UUID para id_usuario_rol)
    const usuarioRol = await this.prisma.usuario_roles.create({
      data: {
        id_usuario: usuarioId,
        id_rol: asignarRolDto.id_rol,
        prioridad_usuario: asignarRolDto.prioridad_usuario ?? 1,
        es_rol_principal: asignarRolDto.es_rol_principal ?? false,
        id_horario_especifico: asignarRolDto.id_horario_especifico,
        contexto_especifico: asignarRolDto.contexto_especifico || {},
        fecha_inicio: asignarRolDto.fecha_inicio,
        fecha_fin: asignarRolDto.fecha_fin,
        limites_personalizados: asignarRolDto.limites_personalizados || {},
        autorizado_por: asignarRolDto.autorizado_por,
      },
      include: {
        roles: true,
        horarios: true,
      },
    });

    return usuarioRol;
  }

  async removerRol(usuarioId: number, rolId: number) {
    const usuarioRol = await this.prisma.usuario_roles.findFirst({
      where: {
        id_usuario: usuarioId,
        id_rol: rolId,
        activo: true,
      },
    });

    if (!usuarioRol) {
      throw new NotFoundException('Asignación de rol no encontrada');
    }

    // Desactivar la asignación de rol
    const rolDesactivado = await this.prisma.usuario_roles.update({
      where: { id_usuario_rol: usuarioRol.id_usuario_rol },
      data: { activo: false },
    });

    return {
      message: 'Rol removido del usuario correctamente',
      usuarioroles: rolDesactivado,
    };
  }

  async cambiarPassword(usuarioId: number, cambiarPasswordDto: CambiarPasswordDto, usuarioActualId?: number) {
    const usuario = await this.prisma.usuarios.findUnique({
      where: { id_usuario: usuarioId },
    });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Si no es el mismo usuario, solo permitir a administradores (validación adicional requerida)
    if (usuarioActualId && usuarioActualId !== usuarioId) {
      // Aquí podrías agregar validación de permisos administrativos
    }

    // Verificar contraseña actual solo si la proporciona
    if (cambiarPasswordDto.password_actual) {
      const passwordValida = await bcrypt.compare(
        cambiarPasswordDto.password_actual,
        usuario.password_hash
      );

      if (!passwordValida) {
        throw new UnauthorizedException('Contraseña actual incorrecta');
      }
    }

    // Verificar que la nueva contraseña coincida con la confirmación
    if (cambiarPasswordDto.password_nueva !== cambiarPasswordDto.confirmar_password) {
      throw new BadRequestException('La nueva contraseña y la confirmación no coinciden');
    }

    // Hash de la nueva contraseña
    const saltRounds = 10;
    const nuevaPasswordHash = await bcrypt.hash(cambiarPasswordDto.password_nueva, saltRounds);

    // Generar nuevo JWT secret para invalidar tokens existentes
    const nuevoJwtSecret = this.generateJwtSecret();

    await this.prisma.usuarios.update({
      where: { id_usuario: usuarioId },
      data: {
        password_hash: nuevaPasswordHash,
        jwt_secret: nuevoJwtSecret,
      },
    });

    return {
      message: 'Contraseña actualizada correctamente',
    };
  }

  async findActiveUsers() {
    const usuarios = await this.prisma.usuarios.findMany({
      where: { activo: true },
      orderBy: [
        { apellido_paterno: 'asc' },
        { nombre: 'asc' }
      ],
      select: {
        id_usuario: true,
        numero_empleado: true,
        nombre_usuario: true,
        email: true,
        nombre: true,
        apellido_paterno: true,
        apellido_materno: true,
        departamento: true,
        puesto: true,
        telefono: true,
        celular: true,
        extension: true,
        fecha_creacion: true,
      },
    });

    return usuarios;
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.usuarios.count();
    const activos = await this.prisma.usuarios.count({ where: { activo: true } });
    const inactivos = total - activos;

    const porDepartamento = await this.prisma.usuarios.groupBy({
      by: ['departamento'],
      where: { activo: true },
      _count: true,
    });

    const porNivel = await this.prisma.usuarios.groupBy({
      by: ['nivel'],
      where: { activo: true },
      _count: true,
    });

    const sesionesActivas = await this.prisma.sesiones.count({
      where: { activa: true }
    });

    const usuariosConRoles = await this.prisma.usuarios.count({
      where: {
        activo: true,
        usuario_roles: {
          some: { activo: true }
        }
      }
    });

    return {
      total,
      activos,
      inactivos,
      sesionesActivas,
      usuariosConRoles,
      distribucionPorDepartamento: porDepartamento,
      distribucionPorNivel: porNivel,
    };
  }

  async obtenerDepartamentos() {
    const departamentos = await this.prisma.usuarios.findMany({
      where: { 
        activo: true,
        departamento: { not: null }
      },
      select: { departamento: true },
      distinct: ['departamento'],
      orderBy: { departamento: 'asc' },
    });

    return departamentos.map(d => d.departamento).filter(Boolean);
  }

  async obtenerPuestos() {
    const puestos = await this.prisma.usuarios.findMany({
      where: { 
        activo: true,
        puesto: { not: null }
      },
      select: { puesto: true },
      distinct: ['puesto'],
      orderBy: { puesto: 'asc' },
    });

    return puestos.map(p => p.puesto).filter(Boolean);
  }

  async obtenerRolesYPermisos(usuarioId: number) {
    // Verificar que el usuario existe
    const usuario = await this.prisma.usuarios.findUnique({
      where: { id_usuario: usuarioId },
      select: {
        id_usuario: true,
        nombre_usuario: true,
        email: true,
        nombre: true,
        apellido_paterno: true,
        apellido_materno: true,
        activo: true,
      },
    });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (!usuario.activo) {
      throw new NotFoundException('Usuario inactivo');
    }

    // Obtener todos los roles y permisos del usuario (misma consulta que en el login)
    const roles = await this.prisma.usuario_roles.findMany({
      where: { 
        id_usuario: usuarioId, 
        activo: true 
      },
      include: {
        roles: {
          include: {
            permisos: {
              where: { activo: true },
              include: { 
                modulo_acciones: true 
              },
            },
          },
        },
      },
      orderBy: [
        { es_rol_principal: 'desc' },
        { prioridad_usuario: 'asc' },
      ],
    });

    return {
      usuario,
      roles,
      totalRoles: roles.length,
      totalPermisos: roles.reduce((total, userRole) =>
        total + userRole.roles.permisos.length, 0
      ),
    };
  }

  // Función para obtener módulos únicos accesibles del rol
  async getModulosUsuario(idRol: number) {
    const permisos = await this.prisma.permisos.findMany({
      where: {
        id_rol: idRol,
        activo: true,
        permitido: true,
      },
      include: {
        modulo_acciones: {
          include: {
            modulos: true,
          },
        },
      },
    });

    const modulosMap = new Map();

    for (const permiso of permisos) {
      const modulo = permiso.modulo_acciones.modulos;

      if (modulo.activo && modulo.path) {
        modulosMap.set(modulo.id_modulo, {
          id_modulo: modulo.id_modulo,
          codigo: modulo.codigo,
          nombre: modulo.nombre,
          path: modulo.path,
          icono: modulo.icono,
          categoria: modulo.categoria,
          subcategoria: modulo.subcategoria,
          orden_visualizacion: modulo.orden_visualizacion,
        });
      }
    }

    return Array.from(modulosMap.values())
      .sort((a, b) => a.orden_visualizacion - b.orden_visualizacion);
  }

  // Nuevo método: Obtener permisos y rutas de un rol específico
  async getPermisosYRutasDelRol(usuarioId: number, rolId: number) {
    // Verificar que el usuario existe
    const usuario = await this.prisma.usuarios.findUnique({
      where: { id_usuario: usuarioId },
    });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (!usuario.activo) {
      throw new NotFoundException('Usuario inactivo');
    }

    // Verificar que el usuario tiene asignado ese rol
    const usuarioRol = await this.prisma.usuario_roles.findFirst({
      where: {
        id_usuario: usuarioId,
        id_rol: rolId,
        activo: true,
      },
      include: {
        roles: {
          include: {
            permisos: {
              where: { activo: true, permitido: true },
              include: {
                modulo_acciones: true,
              },
            },
          },
        },
      },
    });

    if (!usuarioRol) {
      throw new NotFoundException('El usuario no tiene asignado este rol');
    }

    // Obtener rutas del rol
    const rutas = await this.getModulosUsuario(rolId);

    return {
      id_rol: usuarioRol.roles.id_rol,
      codigo: usuarioRol.roles.codigo,
      nombre: usuarioRol.roles.nombre,
      permisos: usuarioRol.roles.permisos,
      rutas,
    };
  }
}
