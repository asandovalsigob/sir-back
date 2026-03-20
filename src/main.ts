import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { ConfigService } from '@nestjs/config';
import { AssistantInterceptor } from './assistant/interceptors/assistant.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT || 5000;

  // Configurar validación global con transformación
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      whitelist: true,
      forbidNonWhitelisted: false,
      skipMissingProperties: false,
      forbidUnknownValues: false,
    }),
  );

  // Registrar AssistantInterceptor globalmente si está habilitado
  const configService = app.get(ConfigService);
  const assistantEnabled = configService.get<boolean>('assistant.assistantEnabled');

  if (assistantEnabled) {
    app.useGlobalInterceptors(new AssistantInterceptor(configService));
    console.log('✅ Assistant Interceptor enabled - Tracking all requests');
  } else {
    console.log('⚠️  Assistant Interceptor disabled - Set ASSISTANT_ENABLED=true to enable');
  }

  app.enableCors();

  const prisma = app.get(PrismaService);
  await prisma.enableShutdownHooks(app);

  await app.listen(port);
}
bootstrap();