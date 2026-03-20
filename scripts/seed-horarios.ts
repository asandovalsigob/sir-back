import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const horarios = [
    {
      codigo: 'ADMIN_08_16',
      nombre: 'Administrativo 8-16',
      descripcion: 'Horario administrativo municipal',
      horario_semanal: {
        lunes: '08:00-16:00',
        martes: '08:00-16:00',
        miercoles: '08:00-16:00',
        jueves: '08:00-16:00',
        viernes: '08:00-16:00',
        sabado: null,
        domingo: null,
      },
      tipo_horario: 'administrativo',
      aplica_a_tipo: 'municipal',
      activo: true,
    },
    {
      codigo: 'DIRECTIVO_09_17',
      nombre: 'Directivo 9-17',
      descripcion: 'Horario directivo municipal',
      horario_semanal: {
        lunes: '09:00-17:00',
        martes: '09:00-17:00',
        miercoles: '09:00-17:00',
        jueves: '09:00-17:00',
        viernes: '09:00-17:00',
        sabado: null,
        domingo: null,
      },
      tipo_horario: 'gerencial',
      aplica_a_tipo: 'municipal',
      activo: true,
    },
  ];

  for (const horario of horarios) {
    await prisma.horarios.upsert({
      where: { codigo: horario.codigo },
      update: {},
      create: horario,
    });
  }

  console.log('Horarios iniciales insertados.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
