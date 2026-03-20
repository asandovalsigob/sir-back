import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private static isConnected = false;

  constructor() {
    // Configurar logging según el ambiente
    const isProduction = process.env.NODE_ENV === 'production';

    super({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
      // En producción solo loguear errores críticos para evitar spam
      log: isProduction
        ? [{ emit: 'event', level: 'error' }]
        : [
            { emit: 'event', level: 'error' },
            { emit: 'event', level: 'warn' },
          ],
    });

    // Escuchar eventos de error de Prisma (solo errores críticos)
    this.$on('error' as never, (e: any) => {
      this.logger.error('Prisma error event:', e);
    });

    // Warnings solo en development
    if (!isProduction) {
      this.$on('warn' as never, (e: any) => {
        this.logger.warn('Prisma warn event:', e);
      });
    }
  }

  async onModuleInit() {
    if (!PrismaService.isConnected) {
      const maxRetries = 3;
      let retries = 0;

      while (retries < maxRetries && !PrismaService.isConnected) {
        try {
          await this.$connect();
          PrismaService.isConnected = true;
          this.logger.log('✅ Conexión a base de datos establecida');
        } catch (error) {
          retries++;
          this.logger.error(`❌ Error conectando a base de datos (intento ${retries}/${maxRetries}):`, error);

          if (retries < maxRetries) {
            const waitTime = retries * 2000; // Backoff exponencial: 2s, 4s, 6s
            this.logger.log(`⏳ Reintentando en ${waitTime / 1000}s...`);
            await new Promise((resolve) => setTimeout(resolve, waitTime));
          } else {
            throw error;
          }
        }
      }
    }
  }

  async onModuleDestroy() {
    if (PrismaService.isConnected) {
      try {
        this.logger.log('⏳ Cerrando conexiones a base de datos...');
        await this.$disconnect();
        PrismaService.isConnected = false;
        this.logger.log('✅ Desconectado de base de datos');
      } catch (error) {
        this.logger.error('❌ Error desconectando de base de datos:', error);
        // No lanzar el error para permitir que el proceso termine
      }
    }
  }

  async enableShutdownHooks(app: any) {
    // Railway y Docker envían SIGTERM cuando quieren detener el container
    // Usar 'once' en lugar de 'on' para evitar memory leaks por acumulación de listeners

    // SIGTERM: Señal de terminación enviada por Railway/Docker
    process.once('SIGTERM', async () => {
      this.logger.log('🛑 SIGTERM recibido - Cerrando aplicación gracefully...');
      try {
        await app.close();
        process.exit(0);
      } catch (error) {
        this.logger.error('Error en SIGTERM hook:', error);
        process.exit(1);
      }
    });

    // SIGINT: Ctrl+C en desarrollo
    process.once('SIGINT', async () => {
      this.logger.log('🛑 SIGINT recibido - Cerrando aplicación gracefully...');
      try {
        await app.close();
        process.exit(0);
      } catch (error) {
        this.logger.error('Error en SIGINT hook:', error);
        process.exit(1);
      }
    });

    // beforeExit: Última oportunidad antes de que el proceso termine
    process.once('beforeExit', async () => {
      this.logger.log('📤 beforeExit event - Cerrando aplicación...');
      try {
        await app.close();
      } catch (error) {
        this.logger.error('Error en beforeExit hook:', error);
      }
    });
  }
}
