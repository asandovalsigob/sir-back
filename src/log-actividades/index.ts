// Módulo principal
export { LogActividadesModule } from './log-actividades.module';

// Servicios
export { LogActividadesService } from './log-actividades.service';
export { RouteMapperService } from './route-mapper.service';
export { LoggingConfigService } from './logging-config.service';
export { SuspiciousActivityService } from './suspicious-activity.service';

// Controllers
export { LogActividadesController } from './log-actividades.controller';

// Middleware e Interceptors
export { ActivityLoggerMiddleware } from './activity-logger.middleware';
export { ActivityLogInterceptor } from './activity-log.interceptor';

// Decoradores mejorados
export {
  LogActivity,
  NoAudit,
  CashierActivity,
  AuthActivity,
  AdminActivity,
} from './decorators/log-activity.decorator';

export type { LogActivityOptions } from './decorators/log-activity.decorator';

// DTOs
export * from './dto';

// Legacy (mantener compatibilidad)
export { AuditInterceptor, AuditLog, NoAudit as NoAuditLegacy } from './audit.interceptor';
