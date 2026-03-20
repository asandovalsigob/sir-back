import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ConfigService } from '@nestjs/config';
import { ASSISTANT_METADATA_KEY } from '../shared/assistant.constants';
import { TrackActivityOptions } from '../shared/assistant.interfaces';

@Injectable()
export class ActivityTrackingInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // Check if assistant is enabled
    const assistantEnabled = this.configService.get<boolean>('assistant.assistantEnabled');
    if (!assistantEnabled) {
      return next.handle();
    }

    // Get metadata from decorator
    const metadata = this.reflector.get<TrackActivityOptions>(
      ASSISTANT_METADATA_KEY,
      context.getHandler(),
    );

    if (!metadata) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const startTime = Date.now();

    // Extract user info from request (adjust based on your auth implementation)
    const userId = request.user?.id_usuario || request.user?.sub;
    
    // Capture activity metadata
    const activityData = {
      activityType: metadata.activityType,
      pagePath: request.url || request.path,
      action: request.method,
      userId,
      metadata: {
        ...(metadata.includeParams && request.params ? { params: request.params } : {}),
        ...(metadata.includeQuery && request.query ? { query: request.query } : {}),
        ...(metadata.includeBody && request.body ? { body: this.sanitizeBody(request.body) } : {}),
        userAgent: request.headers['user-agent'],
        ip: request.ip,
      },
    };

    return next.handle().pipe(
      tap({
        next: () => {
          // Calculate duration
          const durationMs = Date.now() - startTime;
          
          // Send activity event asynchronously (fire and forget)
          this.sendActivityEvent({
            ...activityData,
            durationMs,
            timestamp: new Date(),
          }).catch((error) => {
            // Log error but don't throw to avoid affecting the main request
            console.error('Failed to track activity:', error);
          });
        },
        error: (error) => {
          // Track errors too
          const durationMs = Date.now() - startTime;
          
          this.sendActivityEvent({
            ...activityData,
            durationMs,
            timestamp: new Date(),
            metadata: {
              ...activityData.metadata,
              error: {
                message: error.message,
                status: error.status,
              },
            },
          }).catch((err) => {
            console.error('Failed to track error activity:', err);
          });
        },
      }),
    );
  }

  /**
   * Send activity event to storage (implement based on your needs)
   * This is a placeholder - you'll implement this in the ActivityTrackerService
   */
  private async sendActivityEvent(data: any): Promise<void> {
    // TODO: Implement actual storage logic in ActivityTrackerService
    // For now, just log to console in development
    if (this.configService.get('NODE_ENV') === 'development') {
      console.log('[Activity Tracked]:', {
        type: data.activityType,
        user: data.userId,
        path: data.pagePath,
        duration: `${data.durationMs}ms`,
      });
    }
  }

  /**
   * Sanitize sensitive data from body
   */
  private sanitizeBody(body: any): any {
    if (!body || typeof body !== 'object') return body;

    const sanitized = { ...body };
    const sensitiveFields = ['password', 'password_hash', 'token', 'secret', 'apiKey'];

    for (const field of sensitiveFields) {
      if (field in sanitized) {
        sanitized[field] = '[REDACTED]';
      }
    }

    return sanitized;
  }
}
