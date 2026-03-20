import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedInfraccionesData() {
  console.log('🌱 Iniciando seeding de datos para infracciones...');

  try {
    // 0. Obtener usuario del sistema
    console.log('👤 Verificando usuario del sistema...');
    const usuarioSistema = await prisma.usuarios.findFirst();
    
    if (!usuarioSistema) {
      throw new Error('No hay usuarios en el sistema. Por favor cree al menos un usuario antes de ejecutar el seed.');
    }
    
    const SYSTEM_USER_ID = usuarioSistema.id_usuario;
    console.log(`ℹ️ Usando ID de usuario: ${SYSTEM_USER_ID} (${usuarioSistema.nombre_usuario})`);

    // 1. Crear estados de adeudo si no existen
    console.log('📊 Verificando estados de adeudo...');
    const estadosCount = await prisma.estados_adeudo.count();
    if (estadosCount === 0) {
      await prisma.estados_adeudo.createMany({
        data: [
          {
            codigo: 'PENDIENTE',
            nombre: 'Pendiente de pago',
            descripcion: 'Infracción generada, pendiente de pago',
            esEstadoFinal: false,
            activo: true,
            idUsuarioCreacion: SYSTEM_USER_ID,
          },
          {
            codigo: 'PAGADO',
            nombre: 'Pagado',
            descripcion: 'Infracción pagada completamente',
            esEstadoFinal: true,
            activo: true,
            idUsuarioCreacion: SYSTEM_USER_ID,
          },
          {
            codigo: 'CANCELADO',
            nombre: 'Cancelado',
            descripcion: 'Infracción cancelada por autoridad competente',
            esEstadoFinal: true,
            activo: true,
            idUsuarioCreacion: SYSTEM_USER_ID,
          },
        ],
      });
      console.log('✅ Estados de adeudo creados');
    } else {
      console.log('ℹ️ Estados de adeudo ya existen');
    }

    // 2. Crear contribuyentes de prueba si no existen
    console.log('👥 Verificando contribuyentes...');
    const contribuyentesCount = await prisma.contribuyentes.count();
    if (contribuyentesCount === 0) {
      await prisma.contribuyentes.createMany({
        data: [
          {
            tipoPersona: 'fisica',
            nombre: 'Juan Carlos',
            apellidoPaterno: 'Pérez',
            apellidoMaterno: 'González',
            rfc: 'PEGJ850315ABC',
            curp: 'PEGJ850315HDFNZN01',
            fechaNacimiento: new Date('1985-03-15'),
            genero: 'M',
            activo: true,
            idUsuarioCreacion: SYSTEM_USER_ID,
          },
          {
            tipoPersona: 'fisica',
            nombre: 'María Elena',
            apellidoPaterno: 'Rodríguez',
            apellidoMaterno: 'López',
            rfc: 'ROLM900722DEF',
            curp: 'ROLM900722MDFNPR02',
            fechaNacimiento: new Date('1990-07-22'),
            genero: 'F',
            activo: true,
            idUsuarioCreacion: SYSTEM_USER_ID,
          },
          {
            tipoPersona: 'moral',
            razonSocial: 'Transportes del Norte S.A. de C.V.',
            rfc: 'TNO950101GHI',
            activo: true,
            idUsuarioCreacion: SYSTEM_USER_ID,
          },
        ],
      });
      console.log('✅ Contribuyentes de prueba creados');
    } else {
      // Actualizar el contribuyente existente con datos completos
      await prisma.contribuyentes.updateMany({
        where: { tipoPersona: 'fisica' },
        data: {
          nombre: 'Juan Carlos',
          apellidoPaterno: 'Pérez',
          apellidoMaterno: 'González',
          rfc: 'PEGJ850315ABC',
          curp: 'PEGJ850315HDFNZN01',
          fechaNacimiento: new Date('1985-03-15'),
          genero: 'M',
          activo: true,
        },
      });
      console.log('✅ Contribuyentes actualizados con datos completos');
    }

    // 3. Crear tipos de infracción si no existen
    console.log('🚗 Verificando tipos de infracción...');
    const tiposInfraccionCount = await prisma.tipos_infraccion.count();
    if (tiposInfraccionCount === 0) {
      await prisma.tipos_infraccion.createMany({
        data: [
          {
            codigo: 'ESTAC-01',
            nombre: 'Estacionamiento en lugar prohibido',
            descripcion: 'Vehículo estacionado en zona de carga y descarga o lugar prohibido',
            requiereVehiculo: true,
            activo: true,
            idUsuarioCreacion: SYSTEM_USER_ID,
          },
          {
            codigo: 'VEL-01',
            nombre: 'Exceso de velocidad (hasta 20 km/h)',
            descripcion: 'Conducir a velocidad superior al límite permitido hasta 20 km/h',
            requiereVehiculo: true,
            activo: true,
            idUsuarioCreacion: SYSTEM_USER_ID,
          },
          {
            codigo: 'VEL-02',
            nombre: 'Exceso de velocidad (más de 20 km/h)',
            descripcion: 'Conducir a velocidad superior al límite permitido en más de 20 km/h',
            requiereVehiculo: true,
            activo: true,
            idUsuarioCreacion: SYSTEM_USER_ID,
          },
          {
            codigo: 'SEM-01',
            nombre: 'No respetar semáforo',
            descripcion: 'Circular sin respetar la señal del semáforo en rojo',
            requiereVehiculo: true,
            activo: true,
            idUsuarioCreacion: SYSTEM_USER_ID,
          },
          {
            codigo: 'DOB-01',
            nombre: 'Vuelta prohibida o en doble fila',
            descripcion: 'Realizar maniobras prohibidas o estacionarse en doble fila',
            requiereVehiculo: true,
            activo: true,
            idUsuarioCreacion: SYSTEM_USER_ID,
          },
        ],
      });
      console.log('✅ Tipos de infracción creados');
    } else {
      console.log('ℹ️ Tipos de infracción ya existen');
    }

    // 4. Mostrar resumen de datos creados
    console.log('\n📋 Resumen de datos disponibles:');
    
    const contribuyentes = await prisma.contribuyentes.findMany({
      select: {
        idContribuyente: true,
        nombre: true,
        apellidoPaterno: true,
        apellidoMaterno: true,
        razonSocial: true,
        rfc: true,
        tipoPersona: true,
      },
      take: 5,
    });

    const tiposInfraccion = await prisma.tipos_infraccion.findMany({
      select: {
        idTipoInfraccion: true,
        codigo: true,
        nombre: true,
        descripcion: true,
      },
      take: 5,
    });

    const estados = await prisma.estados_adeudo.findMany({
      select: {
        idEstado: true,
        codigo: true,
        nombre: true,
      },
      take: 5,
    });

    console.log('\n👥 Contribuyentes disponibles:');
    contribuyentes.forEach(c => {
      const nombre = c.tipoPersona === 'fisica' 
        ? `${c.nombre} ${c.apellidoPaterno} ${c.apellidoMaterno}`
        : c.razonSocial;
      console.log(`  ID: ${c.idContribuyente} - ${nombre} (${c.rfc})`);
    });

    console.log('\n🚗 Tipos de infracción disponibles:');
    tiposInfraccion.forEach(t => {
      console.log(`  ID: ${t.idTipoInfraccion} - ${t.codigo}: ${t.nombre}`);
    });

    console.log('\n📊 Estados disponibles:');
    estados.forEach(e => {
      console.log(`  ID: ${e.idEstado} - ${e.codigo}: ${e.nombre}`);
    });

    console.log('\n🎉 Seeding completado exitosamente!');
    console.log('\n💡 Para crear una infracción, use los IDs mostrados arriba en su request JSON.');
    
  } catch (error) {
    console.error('❌ Error durante el seeding:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  seedInfraccionesData()
    .catch((error) => {
      console.error('❌ Error fatal:', error);
      process.exit(1);
    });
}

export default seedInfraccionesData;
