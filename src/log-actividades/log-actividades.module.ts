import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { LogActividadesService } from './log-actividades.service';
import { LogActividadesController } from './log-actividades.controller';
import { RouteMapperService } from './route-mapper.service';
import { ActivityLoggerMiddleware } from './activity-logger.middleware';
import { ActivityLogInterceptor } from './activity-log.interceptor';
import { SuspiciousActivityService } from './suspicious-activity.service';
import { LoggingConfigService } from './logging-config.service';
import { PrismaService } from '../prisma.service';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [JwtModule.register({})],
  controllers: [LogActividadesController],
  providers: [
    LogActividadesService, 
    RouteMapperService,
    LoggingConfigService,
    ActivityLoggerMiddleware,
    ActivityLogInterceptor,
    SuspiciousActivityService,
    PrismaService,
    // Registrar el interceptor globalmente
    {
      provide: APP_INTERCEPTOR,
      useClass: ActivityLogInterceptor,
    },
  ],
  exports: [
    LogActividadesService, 
    RouteMapperService, 
    LoggingConfigService, 
    ActivityLoggerMiddleware,
    ActivityLogInterceptor,
    SuspiciousActivityService,
  ],
})
export class LogActividadesModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Aplicar el middleware a todas las rutas excepto las excluidas
    // Nota: El interceptor maneja las rutas con @LogActivity, 
    // el middleware maneja las rutas según LoggingConfigService
    consumer
      .apply(ActivityLoggerMiddleware)
      .exclude(
        '/log-actividades/(.*)', // Evitar recursión
        '/health',
        '/test/(.*)',
        '/swagger/(.*)',
        '/favicon.ico',
        '/.well-known/(.*)',
        '/metrics',
        '/ping'
      )
      .forRoutes('*');
  }
}
