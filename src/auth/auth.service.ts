import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwtService: JwtService) { }

  async validateUser(emailOrUsername: string, password: string) {
    // Intentar buscar por email o nombre_usuario
    const user = await this.prisma.usuarios.findFirst({
      where: {
        OR: [
          { email: emailOrUsername },
          { nombre_usuario: emailOrUsername }
        ]
      }
    });

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }

  // Función para limpiar datos sensibles del usuario
  private sanitizeUser(user: any) {
    const { password_hash, jwt_secret, ...sanitizedUser } = user;
    return sanitizedUser;
  }

  // Función para obtener módulos únicos accesibles del usuario
  private async getModulosUsuario(idRol: number) {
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

      // Solo agregar si el módulo está activo y tiene path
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

    // Convertir a array y ordenar por orden_visualizacion
    return Array.from(modulosMap.values())
      .sort((a, b) => a.orden_visualizacion - b.orden_visualizacion);
  }

  async login(emailOrUsername: string, password: string) {
    const user = await this.validateUser(emailOrUsername, password);

    // Obtener TODOS los roles del usuario (simplificados, sin permisos)
    const todosLosRoles = await this.prisma.usuario_roles.findMany({
      where: {
        id_usuario: user.id_usuario,
        activo: true
      },
      include: {
        roles: {
          select: {
            id_rol: true,
            codigo: true,
            nombre: true,
            departamento: true,
          },
        },
      },
      orderBy: [
        { es_rol_principal: 'desc' },
        { prioridad_usuario: 'asc' },
      ],
    });

    // Buscar el rol principal
    let rolPrincipal = todosLosRoles.find(ur => ur.es_rol_principal);

    // Si no hay rol principal, usar el rol por defecto del usuario
    if (!rolPrincipal && user.id_rol_por_defecto) {
      rolPrincipal = todosLosRoles.find(ur => ur.id_rol === user.id_rol_por_defecto);
    }

    // Si aún no hay rol, tomar el primer rol activo
    if (!rolPrincipal) {
      rolPrincipal = todosLosRoles[0];
    }

    // Obtener datos del rol principal
    const rolPrincipalConDatos = rolPrincipal ? await this.prisma.usuario_roles.findFirst({
      where: {
        id_usuario_rol: rolPrincipal.id_usuario_rol
      },
      include: {
        roles: true,
      },
    }) : null;

    // Obtener rutas del rol principal
    const rutas = rolPrincipal
      ? await this.getModulosUsuario(rolPrincipal.id_rol)
      : [];

    // Generar payload para los tokens
    const payload = {
      sub: user.id_usuario,
      email: user.email,
      nombre_usuario: user.nombre_usuario
    };

    // Generar access_token con expiración de 3 horas
    const access_token = this.jwtService.sign(payload, {
      secret: user.jwt_secret,
      expiresIn: '3h'
    });

    // Generar refresh_token con expiración de 24 horas
    const refresh_token = this.jwtService.sign(
      { ...payload, type: 'refresh' },
      {
        secret: user.jwt_secret,
        expiresIn: '24h'
      }
    );

    // Usuario simplificado
    const userSimplificado = {
      id_usuario: user.id_usuario,
      nombre_usuario: user.nombre_usuario,
      email: user.email,
      nombre_completo: `${user.nombre} ${user.apellido_paterno}${user.apellido_materno ? ' ' + user.apellido_materno : ''}`.trim(),
      departamento: user.departamento,
      puesto: user.puesto,
    };

    // Roles simplificados (sin permisos)
    const rolesSimplificados = todosLosRoles.map(ur => ({
      id_usuario_rol: ur.id_usuario_rol,
      id_rol: ur.roles.id_rol,
      codigo: ur.roles.codigo,
      nombre: ur.roles.nombre,
      es_rol_principal: ur.es_rol_principal,
      prioridad_usuario: ur.prioridad_usuario,
    }));

    // Rol activo con rutas
    const rolActivo = rolPrincipalConDatos ? {
      id_rol: rolPrincipalConDatos.roles.id_rol,
      codigo: rolPrincipalConDatos.roles.codigo,
      nombre: rolPrincipalConDatos.roles.nombre,
      rutas,
    } : null;

    return {
      access_token,
      refresh_token,
      user: userSimplificado,
      roles: rolesSimplificados,
      rol_activo: rolActivo,
      token_expires_in: 3 * 60 * 60, // 3 horas en segundos
      refresh_expires_in: 24 * 60 * 60, // 24 horas en segundos
    };
  }

  async refresh(refreshToken: string) {
    try {
      // Primero decodificamos el token sin verificar para obtener el usuario
      const decoded = this.jwtService.decode(refreshToken) as any;

      if (!decoded || !decoded.sub || decoded.type !== 'refresh') {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Obtenemos el usuario para usar su jwt_secret
      const user = await this.prisma.usuarios.findUnique({
        where: { id_usuario: decoded.sub }
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Verificamos el refresh token con el secret del usuario
      const verifiedPayload = this.jwtService.verify(refreshToken, {
        secret: user.jwt_secret
      });

      if (verifiedPayload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid token type');
      }

      // Generamos nuevos tokens
      const payload = {
        sub: user.id_usuario,
        email: user.email,
        nombre_usuario: user.nombre_usuario
      };

      const access_token = this.jwtService.sign(payload, {
        secret: user.jwt_secret,
        expiresIn: '3h'
      });

      const refresh_token = this.jwtService.sign(
        { ...payload, type: 'refresh' },
        {
          secret: user.jwt_secret,
          expiresIn: '24h'
        }
      );

      // Obtener el rol principal del usuario para incluir rutas
      let rolPrincipal = await this.prisma.usuario_roles.findFirst({
        where: {
          id_usuario: user.id_usuario,
          activo: true,
          es_rol_principal: true
        },
        include: {
          roles: true,
        },
      });

      // Si no hay rol principal, usar el rol por defecto
      if (!rolPrincipal && user.id_rol_por_defecto) {
        rolPrincipal = await this.prisma.usuario_roles.findFirst({
          where: {
            id_usuario: user.id_usuario,
            id_rol: user.id_rol_por_defecto,
            activo: true
          },
          include: {
            roles: true,
          },
        });
      }

      // Si aún no hay rol, tomar el primer rol activo
      if (!rolPrincipal) {
        rolPrincipal = await this.prisma.usuario_roles.findFirst({
          where: {
            id_usuario: user.id_usuario,
            activo: true
          },
          include: {
            roles: true,
          },
          orderBy: { prioridad_usuario: 'asc' }
        });
      }

      // Obtener módulos accesibles del usuario
      const rutas = rolPrincipal
        ? await this.getModulosUsuario(rolPrincipal.id_rol)
        : [];

      return {
        access_token,
        refresh_token,
        user: this.sanitizeUser(user),
        rutas, // Módulos con path, nombre, icono para sidebar y validación
        token_expires_in: 3 * 60 * 60, // 3 horas en segundos
        refresh_expires_in: 24 * 60 * 60, // 24 horas en segundos
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  // Método para validar access tokens
  async validateToken(token: string) {
    try {
      const decoded = this.jwtService.decode(token) as any;

      if (!decoded || !decoded.sub) {
        throw new UnauthorizedException('Invalid token');
      }

      const user = await this.prisma.usuarios.findUnique({
        where: { id_usuario: decoded.sub }
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const verifiedPayload = this.jwtService.verify(token, {
        secret: user.jwt_secret
      });

      return { user: this.sanitizeUser(user), payload: verifiedPayload };
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
