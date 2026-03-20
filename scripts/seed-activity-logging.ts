import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedActivityConfig() {
  console.log('🌱 Creando configuración inicial para el sistema de actividades sospechosas...');

  const configs = [
    {
      key: 'suspicious_amount_threshold',
      value: '10000',
      description: 'Monto en pesos considerado sospechoso para transacciones individuales',
    },
    {
      key: 'suspicious_hour_start',
      value: '18',
      description: 'Hora de inicio del período considerado fuera de horario laboral (formato 24h)',
    },
    {
      key: 'suspicious_hour_end',
      value: '8',
      description: 'Hora de fin del período considerado fuera de horario laboral (formato 24h)',
    },
    {
      key: 'max_daily_amount',
      value: '50000',
      description: 'Monto máximo diario permitido por usuario antes de considerarlo sospechoso',
    },
    {
      key: 'max_hourly_transactions',
      value: '20',
      description: 'Número máximo de transacciones por hora antes de considerarlo sospechoso',
    },
    {
      key: 'suspicious_keywords',
      value: JSON.stringify(['efectivo', 'cash', 'grande', 'urgente', 'rapido', 'favor', 'ayuda']),
      description: 'Palabras clave que pueden indicar actividad sospechosa',
    },
  ];

  for (const config of configs) {
    await prisma.activity_config.upsert({
      where: { key: config.key },
      update: { 
        value: config.value,
        description: config.description,
      },
      create: config,
    });
    console.log(`✅ Configuración '${config.key}' creada/actualizada`);
  }

  // Crear módulo genérico para actividades automáticas si no existe
  console.log('🏗️ Creando módulo genérico para actividades automáticas...');
  
  const genericModule = await prisma.modulos.upsert({
    where: { codigo: 'GENERIC_ACTIVITIES' },
    update: {},
    create: {
      codigo: 'GENERIC_ACTIVITIES',
      nombre: 'Actividades Genéricas',
      descripcion: 'Módulo para actividades automáticas del sistema de logging',
      categoria: 'sistema',
      activo: true,
      path: '/generic',
      orden_visualizacion: 999,
    },
  });

  // Crear acciones comunes para el módulo genérico
  const commonActions = [
    {
      codigo: 'LOGIN',
      nombre: 'Inicio de Sesión',
      descripcion: 'Usuario inicia sesión en el sistema',
    },
    {
      codigo: 'LOGOUT',
      nombre: 'Cierre de Sesión',
      descripcion: 'Usuario cierra sesión en el sistema',
    },
    {
      codigo: 'CREATE_PAYMENT',
      nombre: 'Crear Pago',
      descripcion: 'Registro de nuevo pago en el sistema',
    },
    {
      codigo: 'CASHIER_PAYMENT',
      nombre: 'Pago en Caja',
      descripcion: 'Pago procesado en caja municipal',
    },
    {
      codigo: 'CASH_REGISTER_OPEN',
      nombre: 'Apertura de Caja',
      descripcion: 'Apertura de caja registradora',
    },
    {
      codigo: 'CASH_REGISTER_CLOSE',
      nombre: 'Cierre de Caja',
      descripcion: 'Cierre de caja registradora',
    },
    {
      codigo: 'FAILED_LOGIN',
      nombre: 'Login Fallido',
      descripcion: 'Intento fallido de inicio de sesión',
    },
    {
      codigo: 'CUSTOMER_SERVICE',
      nombre: 'Atención al Cliente',
      descripcion: 'Actividad de atención al cliente completada',
    },
  ];

  for (const action of commonActions) {
    await prisma.modulo_acciones.upsert({
      where: {
        id_modulo_codigo: {
          id_modulo: genericModule.id_modulo,
          codigo: action.codigo,
        },
      },
      update: {},
      create: {
        id_modulo: genericModule.id_modulo,
        codigo: action.codigo,
        nombre: action.nombre,
        descripcion: action.descripcion,
        activo: true,
        orden_visualizacion: 1,
      },
    });
    console.log(`✅ Acción '${action.codigo}' creada/actualizada`);
  }

  console.log('🎉 Configuración inicial completada exitosamente!');
  console.log('\n📋 Próximos pasos:');
  console.log('1. Agregar @LogActivity a los controllers que quieras monitorear');
  console.log('2. Usar LogActivity({ action: "create_payment", trackMoney: true }) para pagos');
  console.log('3. Usar AuthActivity("login") para operaciones de autenticación');
  console.log('4. Usar CashierActivity("payment") para operaciones de caja');
  console.log('\n🔍 Monitoreo automático:');
  console.log('- Montos > $10,000 se marcarán como sospechosos');
  console.log('- Transacciones fuera de horario laboral (18:00-08:00) con montos > $1,000');
  console.log('- Más de 20 transacciones por hora por usuario');
  console.log('- Más de $50,000 por día por usuario');
}

async function main() {
  try {
    await seedActivityConfig();
  } catch (error) {
    console.error('❌ Error ejecutando el seed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
