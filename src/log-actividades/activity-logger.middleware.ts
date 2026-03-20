import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { LogActividadesService } from './log-actividades.service';
import { RouteMapperService } from './route-mapper.service';
import { LoggingConfigService } from './logging-config.service';

// Extender la interfaz Request para incluir información de auditoría
declare global {
  namespace Express {
    interface Request {
      user?: {
        id_usuario: number;
        numero_empleado?: string | null;
        nombre?: string;
        email?: string;
        roles?: any[];
      };
      auditInfo?: {
        startTime: number;
        sessionId?: string;
        activeRole?: string;
        shouldLog: boolean;
        moduloAccionId?: number;
        descripcion?: string;
      };
    }
  }
}

@Injectable()
export class ActivityLoggerMiddleware implements NestMiddleware {
  constructor(
    private readonly logActividadesService: LogActividadesService,
    private readonly routeMapperService: RouteMapperService,
    private readonly loggingConfigService: LoggingConfigService,
  ) {}

  use(req: Request, res: Response, next: NextFunction) {
    const startTime = Date.now();
    
    // Obtener información del usuario desde el token JWT (si existe)
    const authHeader = req.headers.authorization;
    const sessionId = req.headers['x-session-id'] as string;
    const activeRole = req.headers['x-active-role'] as string;

    // Determinar si esta request debe ser loggeada usando la configuración
    const shouldLog = this.loggingConfigService.isPathEnabled(req.path, req.method);
    
    // Mapear la ruta a un módulo-acción usando el servicio de mapeo
    const pathSegments = req.path.split('/').filter(Boolean);
    const controller = pathSegments[0];
    const action = pathSegments[1];
    const routeMapping = this.routeMapperService.getModuloAccionForRoute(controller, req.method, action);

    // Agregar información de auditoría al request
    req.auditInfo = {
      startTime,
      sessionId,
      activeRole,
      shouldLog,
      moduloAccionId: routeMapping?.moduloAccionId,
      descripcion: routeMapping?.descripcion || `${req.method} en ${controller}`,
    };

    // Si no debe ser loggeado, continuar sin más procesamiento
    if (!shouldLog) {
      return next();
    }

    // Interceptar la respuesta para capturar el resultado
    const originalSend = res.send;
    const originalJson = res.json;
    let responseBody: any;
    let responseIntercepted = false;

    // Interceptar res.send()
    res.send = function(body: any) {
      if (!responseIntercepted) {
        responseBody = body;
        responseIntercepted = true;
      }
      return originalSend.call(this, body);
    };

    // Interceptar res.json()
    res.json = function(body: any) {
      if (!responseIntercepted) {
        responseBody = body;
        responseIntercepted = true;
      }
      return originalJson.call(this, body);
    };

    // Cuando la respuesta termine, registrar la actividad
    res.on('finish', () => {
      if (shouldLog && req.user?.id_usuario && req.auditInfo?.moduloAccionId) {
        this.logActivity(req, res, responseBody).catch(error => {
          console.error('Error registrando actividad:', error);
        });
      }
    });

    next();
  }





  private async logActivity(req: Request, res: Response, responseBody: any) {
    try {
      const endTime = Date.now();
      const duration = endTime - (req.auditInfo?.startTime || endTime);
      
      // Determinar el resultado basado en el código de estado
      let resultado = 'exitoso';
      if (res.statusCode >= 400) {
        resultado = 'error';
      } else if (res.statusCode >= 300) {
        resultado = 'redireccion';
      }

      // Construir contexto de la actividad
      const contextoUtilizado = {
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode,
        duration_ms: duration,
        userAgent: req.headers['user-agent'],
        ip: req.ip || req.socket.remoteAddress,
        timestamp: new Date().toISOString(),
      };

      // Incluir parámetros de query si está configurado
      if (this.loggingConfigService.shouldIncludeQuery(req.path, req.method) && Object.keys(req.query).length > 0) {
        contextoUtilizado['query'] = req.query;
      }

      // Incluir parámetros de ruta si están presentes
      if (req.params && Object.keys(req.params).length > 0) {
        contextoUtilizado['params'] = req.params;
      }

      // Incluir headers si está configurado
      if (this.loggingConfigService.shouldIncludeHeaders(req.path, req.method)) {
        const filteredHeaders = this.filterSensitiveData(req.headers, req.path, req.method);
        contextoUtilizado['headers'] = filteredHeaders;
      }

      // Para operaciones POST/PUT/PATCH, incluir información del body si está configurado
      if (this.loggingConfigService.shouldIncludeBody(req.path, req.method) && req.body) {
        const filteredBody = this.filterSensitiveData(req.body, req.path, req.method);
        const bodySize = JSON.stringify(req.body).length;
        
        if (bodySize <= this.loggingConfigService.getMaxBodySize()) {
          contextoUtilizado['body'] = filteredBody;
        } else {
          contextoUtilizado['bodyKeys'] = Object.keys(req.body);
          contextoUtilizado['bodySize'] = bodySize;
          contextoUtilizado['bodyTruncated'] = true;
        }
      } else if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body) {
        // Si no está configurado para incluir el body, solo incluir las claves
        contextoUtilizado['bodyKeys'] = Object.keys(req.body);
      }

      // Extraer recurso afectado de la URL
      const recursoAfectado = this.extractResourceFromRequest(req);

      // Solo registrar si tenemos un módulo-acción válido
      if (req.auditInfo?.moduloAccionId && req.auditInfo.moduloAccionId !== 0) {
        await this.logActividadesService.registrarActividad(
          req.user!.id_usuario,
          req.auditInfo!.moduloAccionId!,
          req.auditInfo!.descripcion!,
          {
            id_sesion: req.auditInfo?.sessionId ? parseInt(req.auditInfo.sessionId) : undefined,
            id_rol_utilizado: req.auditInfo?.activeRole ? parseInt(req.auditInfo.activeRole) : undefined,
            contexto_utilizado: contextoUtilizado,
            recurso_afectado: recursoAfectado,
            resultado: resultado,
            requirio_autorizacion: this.checkIfRequiredAuthorization(req),
          }
        );
      }

    } catch (error) {
      console.error('Error al registrar actividad en middleware:', error);
      // No re-lanzar el error para no afectar la respuesta al cliente
    }
  }

  private extractResourceFromRequest(req: Request): string {
    const pathSegments = req.path.split('/').filter(Boolean);
    const controller = pathSegments[0];
    
    // Buscar un ID en los parámetros
    const resourceId = pathSegments.find(segment => this.isUUID(segment));
    
    if (resourceId) {
      return `${controller}/${resourceId}`;
    }
    
    return controller;
  }

  private checkIfRequiredAuthorization(req: Request): boolean {
    // Lógica para determinar si la operación requirió autorización especial
    // Por ejemplo, operaciones de eliminación o modificación de datos críticos
    const method = req.method.toUpperCase();
    const path = req.path.toLowerCase();
    
    // Operaciones que típicamente requieren autorización especial
    if (method === 'DELETE') {
      return true;
    }
    
    // Rutas específicas que requieren autorización
    const authRequiredPaths = [
      '/usuarios/',
      '/roles/',
      '/permisos/',
    ];
    
    return authRequiredPaths.some(authPath => path.includes(authPath)) && 
           ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  }

  private isUUID(str: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(str);
  }

  private filterSensitiveData(data: any, path: string, method: string): any {
    if (!data || typeof data !== 'object') {
      return data;
    }

    const excludedFields = this.loggingConfigService.getExcludedFields(path, method);
    const filtered = Array.isArray(data) ? [...data] : { ...data };
    
    if (Array.isArray(filtered)) {
      return filtered.map(item => this.filterSensitiveData(item, path, method));
    }
    
    for (const field of excludedFields) {
      if (filtered[field] !== undefined) {
        filtered[field] = '[FILTERED]';
      }
    }

    // Filtrar objetos anidados
    for (const key in filtered) {
      if (filtered[key] && typeof filtered[key] === 'object') {
        filtered[key] = this.filterSensitiveData(filtered[key], path, method);
      }
    }

    return filtered;
  }
}
