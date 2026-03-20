import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);

  constructor(private readonly prisma: PrismaService) {}

  getHello(): string {
    return 'SIR-Lite Backend API is running! 🚀';
  }

  /**
   * Health check que verifica conectividad con la base de datos
   */
  async getHealth(): Promise<{
    status: string;
    timestamp: string;
    uptime: number;
    database: string;
    environment: string;
  }> {
    const startTime = Date.now();
    let databaseStatus = 'disconnected';

    try {
      // Verificar conectividad con la BD
      await this.prisma.$queryRaw`SELECT 1`;
      databaseStatus = 'connected';
    } catch (error) {
      this.logger.error('Database health check failed:', error);
      databaseStatus = 'error';
    }

    const responseTime = Date.now() - startTime;

    return {
      status: databaseStatus === 'connected' ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: databaseStatus,
      environment: process.env.NODE_ENV || 'development',
    };
  }
}
