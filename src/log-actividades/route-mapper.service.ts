import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

interface RouteMapping {
  controller: string;
  method: string;
  action?: string;
  moduloAccionId: number;
  descripcion: string;
  requiereAutorizacion?: boolean;
}

@Injectable()
export class RouteMapperService implements OnModuleInit {
  private routeMappings: Map<string, RouteMapping> = new Map();
  private defaultModuloAccionId: number = 0;

  constructor(private prisma: PrismaService) {}

  async onModuleInit() {
    await this.loadRouteMappings();
  }

  async loadRouteMappings() {
    try {
      // Cargar todos los módulos y sus acciones desde la base de datos
      const modulosConAcciones = await this.prisma.modulos.findMany({
        where: { activo: true },
        include: {
          modulo_acciones: {
            where: { activo: true },
            orderBy: { nombre: 'asc' }
          }
        }
      });

      // Limpiar mappings existentes
      this.routeMappings.clear();

      // Crear mappings automáticos basados en convenciones
      this.createConventionBasedMappings(modulosConAcciones);

      // Crear mappings específicos para casos especiales
      await this.createSpecificMappings();

      console.log(`✅ Cargados ${this.routeMappings.size} mappings de rutas a módulos-acciones`);
    } catch (error) {
      console.error('❌ Error al cargar mappings de rutas:', error);
      // Continuar con mappings por defecto
      this.createFallbackMappings();
    }
  }

  private createConventionBasedMappings(modulosConAcciones: any[]) {
    const httpMethodMapping: Record<string, string[]> = {
      'GET': ['consultar', 'listar', 'obtener', 'ver'],
      'POST': ['crear', 'agregar', 'registrar', 'añadir'],
      'PUT': ['actualizar', 'modificar', 'editar', 'cambiar'],
      'PATCH': ['actualizar', 'modificar', 'editar', 'cambiar'],
      'DELETE': ['eliminar', 'borrar', 'quitar', 'remover']
    };

    for (const modulo of modulosConAcciones) {
      const controllerName = this.getControllerNameFromModulo(modulo.codigo);
      
      for (const accion of modulo.modulo_acciones) {
        // Intentar mapear basado en el nombre de la acción y método HTTP
        for (const [httpMethod, actionKeywords] of Object.entries(httpMethodMapping)) {
          const accionNameLower = accion.nombre.toLowerCase();
          
          if (actionKeywords.some(keyword => accionNameLower.includes(keyword))) {
            const key = this.createMappingKey(controllerName, httpMethod);
            
            this.routeMappings.set(key, {
              controller: controllerName,
              method: httpMethod,
              moduloAccionId: accion.id_modulo_accion,
              descripcion: accion.nombre,
              requiereAutorizacion: accion.requiere_autorizacion
            });

            // También crear mappings para acciones específicas
            if (accion.codigo) {
              const specificKey = this.createMappingKey(controllerName, httpMethod, accion.codigo);
              this.routeMappings.set(specificKey, {
                controller: controllerName,
                method: httpMethod,
                action: accion.codigo,
                moduloAccionId: accion.id_modulo_accion,
                descripcion: accion.nombre,
                requiereAutorizacion: accion.requiere_autorizacion
              });
            }
          }
        }
      }
    }
  }

  private async createSpecificMappings() {
    // Mappings específicos para rutas que no siguen las convenciones
    const specificMappings = [
      // Auth endpoints
      { route: 'auth-POST', action: 'login' },
      { route: 'auth-DELETE', action: 'logout' },
      { route: 'auth-GET', action: 'verify' },
      
      // Endpoints especiales de usuarios
      { route: 'usuarios-GET-perfil', action: 'consultar-perfil' },
      { route: 'usuarios-PATCH-cambiar-password', action: 'cambiar-password' },
      
      // Endpoints de estadísticas
      { route: 'usuarios-GET-estadisticas', action: 'consultar-estadisticas' },
      { route: 'roles-GET-estadisticas', action: 'consultar-estadisticas' },
      { route: 'empresas-GET-estadisticas', action: 'consultar-estadisticas' },
    ];

    for (const mapping of specificMappings) {
      const accion = await this.findAccionByCode(mapping.action);
      if (accion) {
        this.routeMappings.set(mapping.route, {
          controller: mapping.route.split('-')[0],
          method: mapping.route.split('-')[1],
          action: mapping.action,
          moduloAccionId: accion.id_modulo_accion,
          descripcion: accion.nombre,
          requiereAutorizacion: accion.requiere_autorizacion
        });
      }
    }
  }

  private createFallbackMappings() {
    // Mappings de emergencia en caso de error con la base de datos
    const fallbackMappings = [
      { key: 'usuarios-GET', desc: 'Consulta de usuarios' },
      { key: 'usuarios-POST', desc: 'Creación de usuario' },
      { key: 'usuarios-PUT', desc: 'Actualización de usuario' },
      { key: 'usuarios-PATCH', desc: 'Actualización parcial de usuario' },
      { key: 'usuarios-DELETE', desc: 'Eliminación de usuario' },
      { key: 'roles-GET', desc: 'Consulta de roles' },
      { key: 'roles-POST', desc: 'Creación de rol' },
      { key: 'roles-PUT', desc: 'Actualización de rol' },
      { key: 'roles-PATCH', desc: 'Actualización parcial de rol' },
      { key: 'roles-DELETE', desc: 'Eliminación de rol' },
    ];

    // Crear un ID por defecto temporal
    this.defaultModuloAccionId = 0;

    for (const mapping of fallbackMappings) {
      const [controller, method] = mapping.key.split('-');
      this.routeMappings.set(mapping.key, {
        controller,
        method,
        moduloAccionId: this.defaultModuloAccionId,
        descripcion: mapping.desc,
        requiereAutorizacion: false
      });
    }
  }

  public getModuloAccionForRoute(controller: string, method: string, action?: string): RouteMapping | null {
    // Buscar primero con acción específica
    if (action) {
      const specificKey = this.createMappingKey(controller, method, action);
      const specificMapping = this.routeMappings.get(specificKey);
      if (specificMapping) {
        return specificMapping;
      }
    }

    // Buscar con controller y método
    const generalKey = this.createMappingKey(controller, method);
    const generalMapping = this.routeMappings.get(generalKey);
    if (generalMapping) {
      return generalMapping;
    }

    // Si no se encuentra, crear un mapping temporal
    return this.createTemporaryMapping(controller, method, action);
  }

  private createTemporaryMapping(controller: string, method: string, action?: string): RouteMapping {
    const actionDescriptions: Record<string, string> = {
      'GET': 'Consulta',
      'POST': 'Creación',
      'PUT': 'Actualización completa',
      'PATCH': 'Actualización parcial',
      'DELETE': 'Eliminación'
    };

    return {
      controller,
      method,
      action,
      moduloAccionId: this.defaultModuloAccionId || 0,
      descripcion: `${actionDescriptions[method] || method} en ${controller}`,
      requiereAutorizacion: method === 'DELETE' || (method === 'POST' && ['usuarios', 'roles', 'permisos'].includes(controller))
    };
  }

  private createMappingKey(controller: string, method: string, action?: string): string {
    return action ? `${controller}-${method}-${action}` : `${controller}-${method}`;
  }

  private getControllerNameFromModulo(moduloCodigo: string): string {
    // Mapear códigos de módulos a nombres de controladores
    const moduleToController: Record<string, string> = {
      'USR': 'usuarios',
      'ROL': 'roles',
      'PRM': 'permisos',
      'EMP': 'empresas',
      'MOD': 'modulos',
      'ACC': 'acciones',
      'HOR': 'horarios',
      'AUT': 'auth',
      'LOG': 'log-actividades'
    };

    return moduleToController[moduloCodigo] || moduloCodigo.toLowerCase();
  }

  private async findAccionByCode(actionCode: string): Promise<any> {
    try {
      return await this.prisma.modulo_acciones.findFirst({
        where: {
          codigo: actionCode,
          activo: true
        }
      });
    } catch (error) {
      console.error(`Error buscando acción con código ${actionCode}:`, error);
      return null;
    }
  }

  // Método para recargar mappings (útil para actualizaciones en caliente)
  async reloadMappings(): Promise<void> {
    await this.loadRouteMappings();
  }

  // Método para obtener estadísticas de mappings
  getMappingStats(): { total: number; byController: Record<string, number> } {
    const stats = { total: this.routeMappings.size, byController: {} as Record<string, number> };
    
    for (const mapping of this.routeMappings.values()) {
      stats.byController[mapping.controller] = (stats.byController[mapping.controller] || 0) + 1;
    }

    return stats;
  }

  // Método para obtener todos los mappings (útil para debugging)
  getAllMappings(): RouteMapping[] {
    return Array.from(this.routeMappings.values());
  }
}
