import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ConfigService } from '@nestjs/config';

/**
 * Global interceptor that automatically tracks ALL requests
 * when ASSISTANT_ENABLED is true.
 * 
 * This interceptor:
 * - Captures navigation patterns across the entire application
 * - Runs asynchronously to avoid performance impact
 * - Respects excluded routes (health checks, metrics, etc.)
 * - Works independently of the @TrackActivity decorator
 */
@Injectable()
export class AssistantInterceptor implements NestInterceptor {
  private readonly excludedPaths: RegExp[] = [
    /\/health$/,
    /\/metrics$/,
    /\/favicon\.ico$/,
    /\/api-docs/,
    /\/swagger/,
    /\.(css|js|png|jpg|jpeg|gif|svg|ico)$/,
  ];

  constructor(private readonly configService: ConfigService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // Check if assistant is enabled
    const assistantEnabled = this.configService.get<boolean>('assistant.assistantEnabled');
    if (!assistantEnabled) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const path = request.url || request.path;

    // Skip excluded paths
    if (this.isExcludedPath(path)) {
      return next.handle();
    }

    const startTime = Date.now();
    const userId = request.user?.id_usuario || request.user?.sub;

    return next.handle().pipe(
      tap({
        next: (response) => {
          const durationMs = Date.now() - startTime;
          
          // Capture navigation pattern asynchronously (fire and forget)
          this.captureNavigationPattern({
            userId,
            path,
            method: request.method,
            statusCode: context.switchToHttp().getResponse()?.statusCode || 200,
            durationMs,
            timestamp: new Date(),
            userAgent: request.headers['user-agent'],
            ip: request.ip,
            referer: request.headers['referer'],
            query: request.query,
            params: request.params,
          }).catch((error) => {
            // Log error but don't throw to avoid affecting the main request
            if (this.configService.get('NODE_ENV') === 'development') {
              console.error('[AssistantInterceptor] Failed to capture pattern:', error.message);
            }
          });
        },
        error: (error) => {
          const durationMs = Date.now() - startTime;
          
          // Also track errors
          this.captureNavigationPattern({
            userId,
            path,
            method: request.method,
            statusCode: error.status || 500,
            durationMs,
            timestamp: new Date(),
            userAgent: request.headers['user-agent'],
            ip: request.ip,
            error: {
              message: error.message,
              status: error.status,
            },
          }).catch((err) => {
            if (this.configService.get('NODE_ENV') === 'development') {
              console.error('[AssistantInterceptor] Failed to capture error pattern:', err.message);
            }
          });
        },
      }),
    );
  }

  /**
   * Check if the path should be excluded from tracking
   */
  private isExcludedPath(path: string): boolean {
    return this.excludedPaths.some((pattern) => pattern.test(path));
  }

  /**
   * Capture navigation pattern asynchronously
   * TODO: Implement actual storage logic in a dedicated service
   */
  private async captureNavigationPattern(data: any): Promise<void> {
    // This is a placeholder - will be implemented in ActivityTrackerService
    if (this.configService.get('NODE_ENV') === 'development') {
      console.log('[Navigation Pattern]:', {
        user: data.userId || 'anonymous',
        method: data.method,
        path: data.path,
        status: data.statusCode,
        duration: `${data.durationMs}ms`,
      });
    }

    // TODO: Send to ActivityTrackerService for storage
    // Example:
    // await this.activityTrackerService.trackNavigation(data);
  }
}
