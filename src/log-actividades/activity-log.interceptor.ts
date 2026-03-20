import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { LogActividadesService } from './log-actividades.service';
import { SuspiciousActivityService } from './suspicious-activity.service';
import { LOG_ACTIVITY_KEY, LogActivityOptions } from './decorators/log-activity.decorator';

@Injectable()
export class ActivityLogInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ActivityLogInterceptor.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly logActividadesService: LogActividadesService,
    private readonly suspiciousActivityService: SuspiciousActivityService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const handler = context.getHandler();
    
    // Verificar si el endpoint tiene @LogActivity o @NoAudit
    const logConfig = this.reflector.get<LogActivityOptions>(LOG_ACTIVITY_KEY, handler);
    const noAudit = this.reflector.get<boolean>('NO_AUDIT', handler);
    
    // Si tiene @NoAudit, no loggear
    if (noAudit) {
      return next.handle();
    }

    // Si no tiene configuración de logging, pasar al siguiente
    if (!logConfig) {
      return next.handle();
    }

    // Si no hay usuario autenticado, no loggear
    if (!request.user?.id_usuario) {
      return next.handle();
    }

    const startTime = Date.now();
    
    return next.handle().pipe(
      tap(data => {
        // Procesar el log de forma asíncrona para no bloquear la respuesta
        setImmediate(() => {
          this.processLog(request, response, logConfig, data, startTime, 'exitoso');
        });
      }),
      catchError(error => {
        // Loggear también los errores
        setImmediate(() => {
          this.processLog(request, response, logConfig, null, startTime, 'error');
        });
        throw error; // Re-lanzar el error para no afectar el flujo
      })
    );
  }

  private async processLog(
    request: any,
    response: any,
    config: LogActivityOptions,
    responseData: any,
    startTime: number,
    resultado: string,
  ): Promise<void> {
    try {
      const endTime = Date.now();
      const duration = endTime - startTime;

      // Extraer monto automáticamente si trackMoney = true
      let amount: number | null = null;
      if (config.trackMoney && request.body) {
        amount = this.findMoney(request.body);
      }

      // Extraer campos personalizados si están configurados
      const customData = this.extractCustomFields(request.body, config.customFields);

      // Construir detalles del log
      const details: any = {
        method: request.method,
        url: request.originalUrl,
        statusCode: response.statusCode,
        duration_ms: duration,
        userAgent: request.headers['user-agent'],
        ip: request.ip || request.socket.remoteAddress,
        timestamp: new Date().toISOString(),
      };

      // Incluir body si está configurado
      if (config.includeBody && request.body) {
        const filteredBody = this.filterSensitiveFields(request.body, config.excludeFields);
        details.body = filteredBody;
      }

      // Incluir query si está configurado
      if (config.includeQuery && request.query && Object.keys(request.query).length > 0) {
        details.query = request.query;
      }

      // Incluir datos de respuesta para casos específicos
      if (responseData && config.action.includes('login')) {
        details.loginResult = resultado === 'exitoso' ? 'success' : 'failed';
      }

        // Determinar si la actividad es sospechosa
        const isSuspicious = await this.suspiciousActivityService.isSuspicious({
          action: config.action,
          monto_afectado: amount ?? undefined,
          id_usuario: request.user.id_usuario,
          descripcion: config.description || `${config.action} ejecutado`,
          fecha_actividad: new Date(),
          customer_name: customData.customerName,
          payment_method: customData.paymentMethod,
          details,
        });      // Crear el log usando el DTO simplificado
      await this.logActividadesService.createLogFromInterceptor({
        id_usuario: request.user.id_usuario,
        action: config.action,
        descripcion: config.description || `${config.action} - ${request.method} ${request.path}`,
        monto_afectado: amount,
        resultado,
        details,
        is_suspicious: isSuspicious,
        ip_address: request.ip || request.socket.remoteAddress,
        user_agent: request.headers['user-agent'],
        customer_name: customData.customerName,
        ticket_number: customData.ticketNumber,
        payment_method: customData.paymentMethod,
        workstation: request.headers['x-workstation'] || this.getWorkstationFromIP(request.ip),
        duration_ms: duration,
        response_code: response.statusCode.toString(),
        recurso_afectado: this.extractResourceFromRequest(request),
        requirio_autorizacion: config.requiresAuthorization || false,
      });

    } catch (error) {
      this.logger.error('Error procesando log automático:', error);
      // No re-lanzar el error para no afectar la aplicación principal
    }
  }

  /**
   * Busca campos que parezcan dinero en el body de la request
   */
  private findMoney(body: any): number | null {
    if (!body || typeof body !== 'object') {
      return null;
    }

    // Campos comunes que pueden contener dinero
    const moneyFields = [
      'monto', 'amount', 'total', 'precio', 'price', 'cost', 'costo',
      'importe', 'valor', 'value', 'subtotal', 'totalAmount',
      'total_pagado', 'monto_afectado', 'importe_base'
    ];

    for (const field of moneyFields) {
      const value = body[field];
      if (value !== undefined && value !== null && !isNaN(parseFloat(value))) {
        return parseFloat(value);
      }
    }

    // Buscar en objetos anidados
    for (const key in body) {
      if (body[key] && typeof body[key] === 'object') {
        const nestedMoney = this.findMoney(body[key]);
        if (nestedMoney !== null) {
          return nestedMoney;
        }
      }
    }

    return null;
  }

  /**
   * Extrae campos personalizados del body basándose en la configuración
   */
  private extractCustomFields(body: any, customFields?: LogActivityOptions['customFields']): {
    customerName?: string;
    ticketNumber?: string;
    paymentMethod?: string;
  } {
    if (!body || !customFields) {
      return {};
    }

    const result: any = {};

    if (customFields.customerNameField) {
      result.customerName = body[customFields.customerNameField] || 
                           body.customer_name || 
                           body.customerName ||
                           body.cliente;
    }

    if (customFields.ticketNumberField) {
      result.ticketNumber = body[customFields.ticketNumberField] || 
                           body.ticket_number || 
                           body.ticketNumber ||
                           body.folio;
    }

    if (customFields.paymentMethodField) {
      result.paymentMethod = body[customFields.paymentMethodField] || 
                            body.payment_method || 
                            body.paymentMethod ||
                            body.forma_pago;
    }

    return result;
  }

  /**
   * Filtra campos sensibles del body
   */
  private filterSensitiveFields(data: any, excludeFields?: string[]): any {
    if (!data || typeof data !== 'object') {
      return data;
    }

    const defaultSensitiveFields = [
      'password', 'password_hash', 'token', 'jwt_secret', 'secret',
      'authorization', 'access_token', 'refresh_token'
    ];

    const fieldsToExclude = [...defaultSensitiveFields, ...(excludeFields || [])];
    const filtered = Array.isArray(data) ? [...data] : { ...data };

    if (Array.isArray(filtered)) {
      return filtered.map(item => this.filterSensitiveFields(item, excludeFields));
    }

    for (const field of fieldsToExclude) {
      if (filtered[field] !== undefined) {
        filtered[field] = '[FILTERED]';
      }
    }

    // Filtrar objetos anidados
    for (const key in filtered) {
      if (filtered[key] && typeof filtered[key] === 'object') {
        filtered[key] = this.filterSensitiveFields(filtered[key], excludeFields);
      }
    }

    return filtered;
  }

  /**
   * Extrae el recurso afectado de la request
   */
  private extractResourceFromRequest(request: any): string {
    const pathSegments = request.path.split('/').filter(Boolean);
    const controller = pathSegments[0];
    
    // Buscar un ID en los parámetros
    const resourceId = pathSegments.find(segment => this.isUUID(segment));
    
    if (resourceId) {
      return `${controller}/${resourceId}`;
    }
    
    return controller;
  }

  /**
   * Determina la estación de trabajo basándose en la IP
   */
  private getWorkstationFromIP(ip: string): string {
    if (!ip) return 'unknown';
    
    // Lógica simple para determinar estación basándose en IP
    const segments = ip.split('.');
    if (segments.length === 4) {
      return `STATION-${segments[3]}`;
    }
    
    return ip.substring(0, 15); // Limitar longitud
  }

  /**
   * Verifica si una cadena es un UUID
   */
  private isUUID(str: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(str);
  }
}
