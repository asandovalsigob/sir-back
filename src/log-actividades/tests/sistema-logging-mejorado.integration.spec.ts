import { Test, TestingModule } from '@nestjs/testing';
import { LogActividadesService } from '../log-actividades.service';
import { SuspiciousActivityService } from '../suspicious-activity.service';
import { PrismaService } from '../../prisma.service';

describe('Sistema de Logging Mejorado - Test de Integración', () => {
  let logService: LogActividadesService;
  let suspiciousService: SuspiciousActivityService;
  let prisma: PrismaService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LogActividadesService,
        SuspiciousActivityService,
        PrismaService,
      ],
    }).compile();

    logService = module.get<LogActividadesService>(LogActividadesService);
    suspiciousService = module.get<SuspiciousActivityService>(SuspiciousActivityService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('🎯 Caso de Uso: Juan el Cajero', () => {
    const mockUserId = '550e8400-e29b-41d4-a716-446655440001';

    it('✅ Debe detectar monto sospechoso (> $10,000)', async () => {
      const isSuspicious = await suspiciousService.isSuspicious({
        action: 'create_payment',
        monto_afectado: 15000,
        id_usuario: mockUserId,
        descripcion: 'Pago de multa alta',
        fecha_actividad: new Date(),
        customer_name: 'Pedro López',
        payment_method: 'efectivo',
      });

      expect(isSuspicious).toBe(true);
    });

    it('✅ NO debe detectar como sospechoso un pago normal', async () => {
      const isSuspicious = await suspiciousService.isSuspicious({
        action: 'create_payment',
        monto_afectado: 500,
        id_usuario: mockUserId,
        descripcion: 'Pago de predial',
        fecha_actividad: new Date(),
        customer_name: 'María García',
        payment_method: 'tarjeta',
      });

      expect(isSuspicious).toBe(false);
    });

    it('✅ Debe detectar horario sospechoso (fuera de laboral)', async () => {
      const fechaFueraHorario = new Date();
      fechaFueraHorario.setHours(22, 0, 0, 0); // 10 PM

      const isSuspicious = await suspiciousService.isSuspicious({
        action: 'create_payment',
        monto_afectado: 2000,
        id_usuario: mockUserId,
        descripcion: 'Pago nocturno',
        fecha_actividad: fechaFueraHorario,
      });

      expect(isSuspicious).toBe(true);
    });

    it('✅ Debe detectar palabras clave sospechosas', async () => {
      const isSuspicious = await suspiciousService.isSuspicious({
        action: 'create_payment',
        monto_afectado: 800,
        id_usuario: mockUserId,
        descripcion: 'Pago urgente en efectivo, es grande la cantidad',
        customer_name: 'Cliente Urgente',
      });

      expect(isSuspicious).toBe(true);
    });
  });

  describe('📊 Estadísticas del Sistema', () => {
    it('✅ Debe obtener estadísticas sin errores', async () => {
      const stats = await suspiciousService.getSuspiciousActivityStats(7);
      
      expect(stats).toHaveProperty('total');
      expect(stats).toHaveProperty('byUser');
      expect(stats).toHaveProperty('byAction');
      expect(stats).toHaveProperty('totalAmount');
      expect(Array.isArray(stats.byUser)).toBe(true);
      expect(Array.isArray(stats.byAction)).toBe(true);
    });
  });

  describe('🔧 Configuración del Sistema', () => {
    const mockUserId = '550e8400-e29b-41d4-a716-446655440001';
    
    it('✅ Debe poder actualizar configuración', async () => {
      await suspiciousService.updateConfig('suspicious_amount_threshold', 20000);
      
      // Verificar que se aplicó
      const isSuspicious = await suspiciousService.isSuspicious({
        action: 'test',
        monto_afectado: 15000, // Ahora NO debería ser sospechoso
        id_usuario: mockUserId,
      });

      expect(isSuspicious).toBe(false);

      // Restaurar configuración original
      await suspiciousService.updateConfig('suspicious_amount_threshold', 10000);
    });
  });

  describe('🎯 Funcionalidad de Logging', () => {
    const mockUserId = '550e8400-e29b-41d4-a716-446655440001';
    
    it('✅ Debe crear log desde interceptor sin errores', async () => {
      const result = await logService.createLogFromInterceptor({
        id_usuario: mockUserId,
        action: 'test_action',
        descripcion: 'Test de logging automático',
        monto_afectado: 1000,
        resultado: 'exitoso',
        details: {
          test: true,
          timestamp: new Date().toISOString(),
        },
        ip_address: '192.168.1.100',
        customer_name: 'Cliente Test',
        ticket_number: 'TKT-123',
        workstation: 'CAJA-01',
      });

      // Si no hay error, el sistema funciona
      expect(result).toBeDefined();
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });
});

/**
 * 🎯 Para ejecutar estos tests:
 * 
 * npm run test -- --testNamePattern="Sistema de Logging Mejorado"
 * 
 * 📋 Tests que verifican:
 * ✅ Detección automática de actividades sospechosas
 * ✅ Umbrales configurables
 * ✅ Estadísticas del sistema
 * ✅ Funcionalidad de logging
 * ✅ Configuración dinámica
 * 
 * 🚨 Si algún test falla:
 * 1. Verificar que la BD esté corriendo
 * 2. Ejecutar: npm run prisma:generate
 * 3. Ejecutar: npm run prisma:db:push
 * 4. Ejecutar el seed: npm run seed:activity-logging
 */
