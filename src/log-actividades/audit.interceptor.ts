import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { LogActividadesService } from './log-actividades.service';
import { Reflector } from '@nestjs/core';

// Decorador para marcar endpoints que deben ser auditados  
export const AuditLog = (descripcion: string, opciones?: {
  incluirBody?: boolean;
  incluirParams?: boolean;
  recursoAfectado?: string;
  requiereAutorizacion?: boolean;
}) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata('audit-log', { descripcion, ...opciones }, descriptor.value);
    return descriptor;
  };
};

// Decorador para excluir endpoints de la auditoría
export const NoAudit = () => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata('no-audit', true, descriptor.value);
    return descriptor;
  };
};

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly logActividadesService: LogActividadesService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const handler = context.getHandler();
    
    // Verificar si el endpoint debe ser auditado
    const noAudit = this.reflector.get<boolean>('no-audit', handler);
    if (noAudit) {
      return next.handle();
    }

    // Obtener información de auditoría del decorador
    const auditInfo = this.reflector.get<{
      descripcion: string;
      incluirBody?: boolean;
      incluirParams?: boolean;
      recursoAfectado?: string;
      requiereAutorizacion?: boolean;
    }>('audit-log', handler);

    // Si no hay información de auditoría y no es una operación crítica, continuar sin auditar
    if (!auditInfo && !this.isCriticalOperation(request)) {
      return next.handle();
    }

    const startTime = Date.now();
    const usuario = request.user;
    const sesion = request.headers['x-session-id'];
    const rolActivo = request.headers['x-active-role'];

    // Información básica de la actividad
    let descripcion = auditInfo?.descripcion || this.generateDefaultDescription(request);
    let contextoUtilizado: any = {
      method: request.method,
      url: request.url,
      userAgent: request.headers['user-agent'],
      ip: request.ip || request.connection.remoteAddress,
    };

    // Incluir parámetros si se especifica
    if (auditInfo?.incluirParams && (request.params || request.query)) {
      contextoUtilizado.params = request.params;
      contextoUtilizado.query = request.query;
    }

    // Incluir body si se especifica (cuidado con datos sensibles)
    if (auditInfo?.incluirBody && request.body) {
      // Filtrar campos sensibles
      const bodySafe = this.filterSensitiveData(request.body);
      contextoUtilizado.body = bodySafe;
    }

    return next.handle().pipe(
      tap((response) => {
        // Registrar actividad exitosa
        this.registrarActividadAsync({
          id_usuario: usuario?.id_usuario,
          id_sesion: sesion,
          id_rol_utilizado: rolActivo,
          descripcion,
          contexto_utilizado: {
            ...contextoUtilizado,
            duracion_ms: Date.now() - startTime,
            status: 'success',
          },
          recurso_afectado: auditInfo?.recursoAfectado || this.extractResourceFromUrl(request.url),
          resultado: 'exitoso',
          requirio_autorizacion: auditInfo?.requiereAutorizacion || false,
          id_modulo_accion: this.getModuloAccionId(request),
        });
      }),
      catchError((error) => {
        // Registrar actividad con error
        this.registrarActividadAsync({
          id_usuario: usuario?.id_usuario,
          id_sesion: sesion,
          id_rol_utilizado: rolActivo,
          descripcion: `${descripcion} - ERROR: ${error.message}`,
          contexto_utilizado: {
            ...contextoUtilizado,
            duracion_ms: Date.now() - startTime,
            status: 'error',
            error: {
              message: error.message,
              status: error.status || 500,
            },
          },
          recurso_afectado: auditInfo?.recursoAfectado || this.extractResourceFromUrl(request.url),
          resultado: 'error',
          requirio_autorizacion: auditInfo?.requiereAutorizacion || false,
          id_modulo_accion: this.getModuloAccionId(request),
        });
        throw error;
      }),
    );
  }

  private async registrarActividadAsync(data: any) {
    try {
      // Solo registrar si tenemos la información mínima requerida
      if (data.id_usuario && data.id_modulo_accion) {
        await this.logActividadesService.registrarActividad(
          data.id_usuario,
          data.id_modulo_accion,
          data.descripcion,
          {
            id_sesion: data.id_sesion,
            id_rol_utilizado: data.id_rol_utilizado,
            contexto_utilizado: data.contexto_utilizado,
            recurso_afectado: data.recurso_afectado,
            resultado: data.resultado,
            requirio_autorizacion: data.requirio_autorizacion,
          },
        );
      }
    } catch (error) {
      // Log el error pero no interrumpir el flujo principal
      console.error('Error al registrar actividad en auditoría:', error);
    }
  }

  private isCriticalOperation(request: any): boolean {
    const method = request.method.toUpperCase();
    const url = request.url.toLowerCase();
    
    // Operaciones críticas que siempre deben auditarse
    const criticalOperations = [
      'POST', 'PUT', 'PATCH', 'DELETE'
    ];
    
    const criticalPaths = [
      '/auth/',
      '/usuarios/',
      '/roles/',
      '/permisos/',
      '/empresas/',
    ];

    return criticalOperations.includes(method) || 
           criticalPaths.some(path => url.includes(path));
  }

  private generateDefaultDescription(request: any): string {
    const method = request.method;
    const controller = this.extractControllerFromUrl(request.url);
    
    const actionMap: Record<string, string> = {
      'GET': 'Consulta',
      'POST': 'Creación',
      'PUT': 'Actualización completa',
      'PATCH': 'Actualización parcial',
      'DELETE': 'Eliminación',
    };

    return `${actionMap[method] || method} en ${controller}`;
  }

  private extractControllerFromUrl(url: string): string {
    const segments = url.split('/').filter(Boolean);
    return segments[0] || 'unknown';
  }

  private extractResourceFromUrl(url: string): string {
    const segments = url.split('/').filter(Boolean);
    // Intentar extraer un ID de recurso o usar el controlador
    const lastSegment = segments[segments.length - 1];
    if (this.isUUID(lastSegment)) {
      return `${segments[0]}/${lastSegment}`;
    }
    return segments[0] || url;
  }

  private isUUID(str: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(str);
  }

  private getModuloAccionId(request: any): string {
    // Esta función debería mapear las rutas a módulos-acciones específicos
    // Por ahora, usaremos un mapeo básico
    const controller = this.extractControllerFromUrl(request.url);
    const method = request.method;
    
    // Esto debería ser configurado dinámicamente o almacenado en base de datos
    const routeMapping: Record<string, string> = {
      // Mapeo básico de rutas a IDs de módulo-acción
      'usuarios-GET': 'consultar-usuarios-id',
      'usuarios-POST': 'crear-usuarios-id',
      'usuarios-PUT': 'actualizar-usuarios-id',
      'usuarios-PATCH': 'actualizar-usuarios-id',
      'usuarios-DELETE': 'eliminar-usuarios-id',
      // Agregar más mappings según sea necesario
    };

    const key = `${controller}-${method}`;
    return routeMapping[key] || 'default-action-id'; // Debería ser un ID válido de la BD
  }

  private filterSensitiveData(body: any): any {
    if (!body || typeof body !== 'object') {
      return body;
    }

    const sensitiveFields = [
      'password',
      'password_hash',
      'jwt_secret',
      'token',
      'authorization',
      'credit_card',
      'ssn',
      'phone',
      'email', // Dependiendo de las políticas de privacidad
    ];

    const filtered = { ...body };
    
    for (const field of sensitiveFields) {
      if (filtered[field]) {
        filtered[field] = '[FILTERED]';
      }
    }

    return filtered;
  }
}
