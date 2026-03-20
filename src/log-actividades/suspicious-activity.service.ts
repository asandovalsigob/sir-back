import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

export interface SuspiciousActivityConfig {
  suspicious_amount_threshold: number;
  suspicious_hour_start: number;
  suspicious_hour_end: number;
  max_daily_amount: number;
  max_hourly_transactions: number;
  suspicious_keywords: string[];
}

@Injectable()
export class SuspiciousActivityService {
  private readonly logger = new Logger(SuspiciousActivityService.name);
  private config: SuspiciousActivityConfig = {
    suspicious_amount_threshold: 10000,
    suspicious_hour_start: 18,
    suspicious_hour_end: 8,
    max_daily_amount: 50000,
    max_hourly_transactions: 20,
    suspicious_keywords: ['efectivo', 'cash', 'grande', 'urgente', 'rapido'],
  };

  constructor(private readonly prisma: PrismaService) {
    this.loadConfig();
  }

  /**
   * Determina si una actividad es sospechosa basándose en múltiples criterios
   */
  async isSuspicious(data: {
    action: string;
    monto_afectado?: number;
    id_usuario: number;
    descripcion?: string;
    fecha_actividad?: Date;
    customer_name?: string;
    payment_method?: string;
    details?: any;
  }): Promise<boolean> {
    try {
      const reasons: string[] = [];
      
      // 1. Verificar monto alto
      if (await this.isHighAmount(data.monto_afectado)) {
        reasons.push('Monto alto');
      }

      // 2. Verificar horario sospechoso
      if (await this.isSuspiciousTime(data.fecha_actividad, data.monto_afectado)) {
        reasons.push('Horario fuera de rango normal');
      }

      // 3. Verificar patrón de usuario
      if (await this.hasSuspiciousUserPattern(data.id_usuario, data.monto_afectado)) {
        reasons.push('Patrón inusual del usuario');
      }

      // 4. Verificar múltiples transacciones rápidas
      if (await this.hasRapidTransactions(data.id_usuario)) {
        reasons.push('Múltiples transacciones en poco tiempo');
      }

      // 5. Verificar palabras clave sospechosas
      if (this.hasSuspiciousKeywords(data.descripcion, data.customer_name)) {
        reasons.push('Palabras clave sospechosas');
      }

      // 6. Verificar métodos de pago inusuales
      if (this.isSuspiciousPaymentMethod(data.payment_method, data.monto_afectado)) {
        reasons.push('Método de pago inusual para el monto');
      }

      if (reasons.length > 0) {
        this.logger.warn(`Actividad sospechosa detectada para usuario ${data.id_usuario}: ${reasons.join(', ')}`);
        return true;
      }

      return false;
    } catch (error) {
      this.logger.error('Error evaluando actividad sospechosa:', error);
      return false; // En caso de error, no marcar como sospechoso
    }
  }

  /**
   * Verifica si el monto es considerado alto
   */
  private async isHighAmount(amount?: number): Promise<boolean> {
    if (!amount) return false;
    return amount > this.config.suspicious_amount_threshold;
  }

  /**
   * Verifica si el horario es sospechoso (fuera del horario laboral)
   */
  private async isSuspiciousTime(fecha?: Date, amount?: number): Promise<boolean> {
    if (!fecha || !amount) return false;
    
    const hour = fecha.getHours();
    const isOutsideHours = hour >= this.config.suspicious_hour_start || hour <= this.config.suspicious_hour_end;
    const isWeekend = fecha.getDay() === 0 || fecha.getDay() === 6; // Domingo = 0, Sábado = 6
    
    // Solo sospechoso si es monto alto fuera de horario laboral o en fin de semana
    return (isOutsideHours || isWeekend) && amount > 1000;
  }

  /**
   * Verifica patrones sospechosos del usuario
   */
  private async hasSuspiciousUserPattern(userId: number, amount?: number): Promise<boolean> {
    if (!amount) return false;

    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Verificar total del día
      const dailyTotal = await this.prisma.log_actividades.aggregate({
        where: {
          id_usuario: userId,
          fecha_actividad: {
            gte: today,
            lt: tomorrow,
          },
          monto_afectado: {
            not: null,
          },
        },
        _sum: {
          monto_afectado: true,
        },
      });

      const totalDaily = Number(dailyTotal._sum?.monto_afectado) || 0;
      
      if (totalDaily + amount > this.config.max_daily_amount) {
        return true;
      }

      // Verificar promedio histórico del usuario
      const userAverage = await this.getUserAverageTransaction(userId);
      if (amount > userAverage * 5) { // 5 veces el promedio
        return true;
      }

      return false;
    } catch (error) {
      this.logger.error('Error verificando patrón de usuarios:', error);
      return false;
    }
  }

  /**
   * Verifica múltiples transacciones en poco tiempo
   */
  private async hasRapidTransactions(userId: number): Promise<boolean> {
    try {
      const oneHourAgo = new Date();
      oneHourAgo.setHours(oneHourAgo.getHours() - 1);

      const recentTransactions = await this.prisma.log_actividades.count({
        where: {
          id_usuario: userId,
          fecha_actividad: {
            gte: oneHourAgo,
          },
          monto_afectado: {
            not: null,
          },
        },
      });

      return recentTransactions > this.config.max_hourly_transactions;
    } catch (error) {
      this.logger.error('Error verificando transacciones rápidas:', error);
      return false;
    }
  }

  /**
   * Verifica palabras clave sospechosas en descripción o nombre del cliente
   */
  private hasSuspiciousKeywords(description?: string, customerName?: string): boolean {
    const text = `${description || ''} ${customerName || ''}`.toLowerCase();
    
    return this.config.suspicious_keywords.some(keyword => 
      text.includes(keyword.toLowerCase())
    );
  }

  /**
   * Verifica métodos de pago sospechosos para ciertos montos
   */
  private isSuspiciousPaymentMethod(paymentMethod?: string, amount?: number): boolean {
    if (!paymentMethod || !amount) return false;

    const method = paymentMethod.toLowerCase();
    
    // Efectivo en montos muy altos
    if ((method.includes('efectivo') || method.includes('cash')) && amount > 15000) {
      return true;
    }

    return false;
  }

  /**
   * Obtiene el promedio de transacciones del usuario
   */
  private async getUserAverageTransaction(userId: number): Promise<number> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const average = await this.prisma.log_actividades.aggregate({
        where: {
          id_usuario: userId,
          fecha_actividad: {
            gte: thirtyDaysAgo,
          },
          monto_afectado: {
            not: null,
          },
        },
        _avg: {
          monto_afectado: true,
        },
      });

      return Number(average._avg?.monto_afectado) || 1000; // Default si no hay historial
    } catch (error) {
      this.logger.error('Error calculando promedio de usuarios:', error);
      return 1000;
    }
  }

  /**
   * Carga la configuración desde la base de datos
   */
  private async loadConfig(): Promise<void> {
    try {
      const configs = await this.prisma.activity_config.findMany();
      
      for (const config of configs) {
        if (config.key in this.config) {
          if (config.key === 'suspicious_keywords') {
            this.config[config.key] = JSON.parse(config.value);
          } else {
            this.config[config.key] = parseFloat(config.value);
          }
        }
      }
    } catch (error) {
      this.logger.warn('No se pudo cargar configuración, usando valores por defecto:', error);
    }
  }

  /**
   * Actualiza la configuración
   */
  async updateConfig(key: keyof SuspiciousActivityConfig, value: any): Promise<void> {
    try {
      const stringValue = typeof value === 'object' ? JSON.stringify(value) : value.toString();
      
      await this.prisma.activity_config.upsert({
        where: { key },
        update: { value: stringValue },
        create: { 
          key, 
          value: stringValue,
          description: `Configuración de ${key}`,
        },
      });

      // Actualizar configuración en memoria
      this.config[key] = value;
      
      this.logger.log(`Configuración actualizada: ${key} = ${stringValue}`);
    } catch (error) {
      this.logger.error('Error actualizando configuración:', error);
    }
  }

  /**
   * Obtiene estadísticas de actividades sospechosas
   */
  async getSuspiciousActivityStats(days: number = 30): Promise<{
    total: number;
    byUser: Array<{ userId: number; count: number; userName: string }>;
    byAction: Array<{ action: string; count: number }>;
    totalAmount: number;
  }> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const suspiciousActivities = await this.prisma.log_actividades.findMany({
        where: {
          is_suspicious: true,
          fecha_actividad: {
            gte: startDate,
          },
        },
        include: {
          usuarios: {
            select: {
              nombre: true,
              apellido_paterno: true,
            },
          },
        },
      });

      interface UserStats {
        userId: number;
        count: number;
        userName: string;
      }

      interface ActionStats {
        action: string;
        count: number;
      }

      const byUser: UserStats[] = suspiciousActivities.reduce((acc: UserStats[], activity) => {
        const existing = acc.find(u => u.userId === activity.id_usuario);
        if (existing) {
          existing.count++;
        } else {
          acc.push({
            userId: activity.id_usuario,
            count: 1,
            userName: `${(activity as any).usuario.nombre} ${(activity as any).usuario.apellido_paterno}`,
          });
        }
        return acc;
      }, []);

      const byAction: ActionStats[] = suspiciousActivities.reduce((acc: ActionStats[], activity) => {
        const existing = acc.find(a => a.action === (activity as any).action);
        if (existing) {
          existing.count++;
        } else {
          acc.push({
            action: (activity as any).action || 'unknown',
            count: 1,
          });
        }
        return acc;
      }, []);

      const totalAmount = suspiciousActivities.reduce((sum, activity) => {
        return sum + (Number(activity.monto_afectado) || 0);
      }, 0);

      return {
        total: suspiciousActivities.length,
        byUser: byUser.sort((a, b) => b.count - a.count),
        byAction: byAction.sort((a, b) => b.count - a.count),
        totalAmount,
      };
    } catch (error) {
      this.logger.error('Error obteniendo estadísticas de actividades sospechosas:', error);
      return {
        total: 0,
        byUser: [],
        byAction: [],
        totalAmount: 0,
      };
    }
  }
}
