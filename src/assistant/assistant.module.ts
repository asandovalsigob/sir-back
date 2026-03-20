// AssistantModule: Feature module for intelligent assistant
import { Module, DynamicModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import assistantConfig from './assistant.config';
import { ActivityTrackingInterceptor } from './interceptors/activity-tracking.interceptor';

@Module({
  imports: [
    ConfigModule.forFeature(assistantConfig),
  ],
  providers: [
    // Global interceptor for activity tracking
    {
      provide: APP_INTERCEPTOR,
      useClass: ActivityTrackingInterceptor,
    },
  ],
  exports: [
    // Export services that other modules might need
  ],
})
export class AssistantModule {
  static forRoot(config?: Record<string, any>): DynamicModule {
    return {
      module: AssistantModule,
      imports: [ConfigModule.forFeature(assistantConfig)],
      providers: [
        {
          provide: 'ASSISTANT_CONFIG',
          useValue: config || {},
        },
        // Global interceptor for activity tracking
        {
          provide: APP_INTERCEPTOR,
          useClass: ActivityTrackingInterceptor,
        },
      ],
      exports: [
        // Export services that other modules might need
      ],
    };
  }
}