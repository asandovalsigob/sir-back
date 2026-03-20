import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';

const prisma = new PrismaClient();

async function main() {
  const superAdminEmail = 'superadmin@sir-lite.com';
  const password = 'SuperAdmin2025!';
  const hashedPassword = await bcrypt.hash(password, 10);
  const jwtSecret = randomBytes(32).toString('hex');

  // Crear empresa principal si no existe
  const empresa = await prisma.empresas.upsert({
    where: { codigo: 'PRINCIPAL' },
    update: {},
    create: {
      codigo: 'PRINCIPAL',
      nombre: 'Empresa Principal',
      tipo: 'Municipal',
      activa: true,
    },
  });

  // Obtener o crear el primer horario disponible
  let horario = await prisma.horarios.findFirst();
  if (!horario) {
    // Crear horario por defecto si no existe
    horario = await prisma.horarios.create({
      data: {
        codigo: 'DEFAULT_08_16',
        nombre: 'Horario por defecto 8-16',
        descripcion: 'Horario administrativo por defecto',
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
    });
  }

  // Crear rol Super Admin si no existe
  const superRole = await prisma.roles.upsert({
    where: { codigo: 'SUPER_ADMIN' },
    update: {},
    create: {
      codigo: 'SUPER_ADMIN',
      nombre: 'Super Administrador',
      descripcion: 'Rol con acceso total al sistema',
      categoria: 'Directivo',
      nivel: 'Alto',
      prioridad_orden: 1,
      es_rol_principal: true,
      puede_ser_por_defecto: true,
      activo: true,
    },
  });

  // Crear usuario Super Admin
  const superAdmin = await prisma.usuarios.upsert({
    where: { email: superAdminEmail },
    update: {},
    create: {
      id_empresa: empresa.id_empresa,
      numero_empleado: '00001',
      nombre_usuario: 'superadmin',
      email: superAdminEmail,
      password_hash: hashedPassword,
      nombre: 'Super',
      apellido_paterno: 'Admin',
      apellido_materno: 'Sistema',
      departamento: 'Sistemas',
      puesto: 'Super Administrador',
      nivel: 'Alto',
      activo: true,
      jwt_secret: jwtSecret,
      id_horario_base: horario.id_horario,
      id_rol_por_defecto: superRole.id_rol,
    },
  });

  // Asignar rol al usuario
  const existingUserRole = await prisma.usuario_roles.findFirst({
    where: {
      id_usuario: superAdmin.id_usuario,
      id_rol: superRole.id_rol,
      activo: true,
    },
  });

  if (!existingUserRole) {
    await prisma.usuario_roles.create({
      data: {
        id_usuario: superAdmin.id_usuario,
        id_rol: superRole.id_rol,
        prioridad_usuario: 1,
        es_rol_principal: true,
        fecha_inicio: new Date(),
        activo: true,
      },
    });
  }

  // Asignar todos los permisos al rol Super Admin
  const acciones = await prisma.modulo_acciones.findMany();
  for (const accion of acciones) {
    await prisma.permisos.upsert({
      where: { 
        id_rol_id_modulo_accion: { 
          id_rol: superRole.id_rol, 
          id_modulo_accion: accion.id_modulo_accion 
        } 
      },
      update: {},
      create: {
        id_rol: superRole.id_rol,
        id_modulo_accion: accion.id_modulo_accion,
        permitido: true,
        activo: true,
      },
    });
  }

  console.log('Super Admin creado con acceso total.');
  console.log(`Email: ${superAdminEmail}`);
  console.log(`Password: ${password}`);
  console.log(`Usuario ID: ${superAdmin.id_usuario}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
