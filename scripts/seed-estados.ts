import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const estados = [
    { nombreEstado: 'Aguascalientes', claveEstado: '01', abreviatura: 'AGS' },
    { nombreEstado: 'Baja California', claveEstado: '02', abreviatura: 'BC' },
    { nombreEstado: 'Baja California Sur', claveEstado: '03', abreviatura: 'BCS' },
    { nombreEstado: 'Campeche', claveEstado: '04', abreviatura: 'CAMP' },
    { nombreEstado: 'Coahuila', claveEstado: '05', abreviatura: 'COAH' },
    { nombreEstado: 'Colima', claveEstado: '06', abreviatura: 'COL' },
    { nombreEstado: 'Chiapas', claveEstado: '07', abreviatura: 'CHIS' },
    { nombreEstado: 'Chihuahua', claveEstado: '08', abreviatura: 'CHIH' },
    { nombreEstado: 'Ciudad de México', claveEstado: '09', abreviatura: 'CDMX' },
    { nombreEstado: 'Durango', claveEstado: '10', abreviatura: 'DGO' },
    { nombreEstado: 'Guanajuato', claveEstado: '11', abreviatura: 'GTO' },
    { nombreEstado: 'Guerrero', claveEstado: '12', abreviatura: 'GRO' },
    { nombreEstado: 'Hidalgo', claveEstado: '13', abreviatura: 'HGO' },
    { nombreEstado: 'Jalisco', claveEstado: '14', abreviatura: 'JAL' },
    { nombreEstado: 'México', claveEstado: '15', abreviatura: 'MEX' },
    { nombreEstado: 'Michoacán', claveEstado: '16', abreviatura: 'MICH' },
    { nombreEstado: 'Morelos', claveEstado: '17', abreviatura: 'MOR' },
    { nombreEstado: 'Nayarit', claveEstado: '18', abreviatura: 'NAY' },
    { nombreEstado: 'Nuevo León', claveEstado: '19', abreviatura: 'NL' },
    { nombreEstado: 'Oaxaca', claveEstado: '20', abreviatura: 'OAX' },
    { nombreEstado: 'Puebla', claveEstado: '21', abreviatura: 'PUE' },
    { nombreEstado: 'Querétaro', claveEstado: '22', abreviatura: 'QRO' },
    { nombreEstado: 'Quintana Roo', claveEstado: '23', abreviatura: 'QROO' },
    { nombreEstado: 'San Luis Potosí', claveEstado: '24', abreviatura: 'SLP' },
    { nombreEstado: 'Sinaloa', claveEstado: '25', abreviatura: 'SIN' },
    { nombreEstado: 'Sonora', claveEstado: '26', abreviatura: 'SON' },
    { nombreEstado: 'Tabasco', claveEstado: '27', abreviatura: 'TAB' },
    { nombreEstado: 'Tamaulipas', claveEstado: '28', abreviatura: 'TAMPS' },
    { nombreEstado: 'Tlaxcala', claveEstado: '29', abreviatura: 'TLAX' },
    { nombreEstado: 'Veracruz', claveEstado: '30', abreviatura: 'VER' },
    { nombreEstado: 'Yucatán', claveEstado: '31', abreviatura: 'YUC' },
    { nombreEstado: 'Zacatecas', claveEstado: '32', abreviatura: 'ZAC' },
  ];

  console.log('Insertando estados de la República Mexicana...');

  for (const estado of estados) {
    await prisma.estados.create({
      data: {
        ...estado,
        activo: true,
      },
    });
  }

  console.log(`✅ ${estados.length} estados insertados correctamente.`);
}

main()
  .catch((e) => {
    console.error('Error al insertar estados:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
