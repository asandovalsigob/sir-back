-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "adeudos_schema";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "catalogos_schema";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "descuentos_schema";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "facturacion_schema";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "global_sistema";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "infracciones_schema";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "padrones_schema";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "pagos_schema";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "reincidencias_schema";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "tepic_municipal";

-- CreateTable
CREATE TABLE "global_sistema"."empresa_subscripciones" (
    "id_subscripcion" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "id_plan" INTEGER NOT NULL,
    "fecha_inicio" TIMESTAMP(3) NOT NULL,
    "fecha_vencimiento" TIMESTAMP(3),
    "configuracion_especial" JSONB DEFAULT '{}',
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "empresa_subscripciones_pkey" PRIMARY KEY ("id_subscripcion")
);

-- CreateTable
CREATE TABLE "global_sistema"."empresas" (
    "id_empresa" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(200) NOT NULL,
    "tipo" VARCHAR(30) NOT NULL,
    "configuracion" JSONB DEFAULT '{}',
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "empresas_pkey" PRIMARY KEY ("id_empresa")
);

-- CreateTable
CREATE TABLE "global_sistema"."horarios" (
    "id_horario" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(200),
    "horario_semanal" JSONB NOT NULL,
    "tipo_horario" VARCHAR(30),
    "aplica_a_tipo" VARCHAR(30),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "horarios_pkey" PRIMARY KEY ("id_horario")
);

-- CreateTable
CREATE TABLE "global_sistema"."modulo_acciones" (
    "id_modulo_accion" SERIAL NOT NULL,
    "id_modulo" INTEGER NOT NULL,
    "codigo" VARCHAR(100) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(200),
    "requiere_autorizacion" BOOLEAN NOT NULL DEFAULT false,
    "nivel_criticidad" VARCHAR(20),
    "orden_visualizacion" INTEGER NOT NULL DEFAULT 1,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "modulo_acciones_pkey" PRIMARY KEY ("id_modulo_accion")
);

-- CreateTable
CREATE TABLE "global_sistema"."modulos" (
    "id_modulo" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(200),
    "icono" VARCHAR(50),
    "categoria" VARCHAR(50),
    "orden_visualizacion" INTEGER NOT NULL DEFAULT 1,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "path" VARCHAR(200),

    CONSTRAINT "modulos_pkey" PRIMARY KEY ("id_modulo")
);

-- CreateTable
CREATE TABLE "global_sistema"."plan_modulos" (
    "id_plan_modulo" SERIAL NOT NULL,
    "id_plan" INTEGER NOT NULL,
    "id_modulo" INTEGER NOT NULL,
    "incluido" BOOLEAN NOT NULL DEFAULT true,
    "limitaciones" JSONB DEFAULT '{}',

    CONSTRAINT "plan_modulos_pkey" PRIMARY KEY ("id_plan_modulo")
);

-- CreateTable
CREATE TABLE "global_sistema"."planes" (
    "id_plan" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(200),
    "precio" DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    "tipo_organizacion" VARCHAR(30),
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "planes_pkey" PRIMARY KEY ("id_plan")
);

-- CreateTable
CREATE TABLE "tepic_municipal"."activity_config" (
    "id" SERIAL NOT NULL,
    "key" VARCHAR(100) NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tepic_municipal"."log_actividades" (
    "id_actividad" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "id_sesion" INTEGER,
    "id_modulo_accion" INTEGER NOT NULL,
    "descripcion" TEXT NOT NULL,
    "id_rol_utilizado" INTEGER,
    "recurso_afectado" VARCHAR(100),
    "monto_afectado" DECIMAL(15,2),
    "resultado" VARCHAR(20) DEFAULT 'exitoso',
    "requirio_autorizacion" BOOLEAN NOT NULL DEFAULT false,
    "autorizado_por" VARCHAR(26),
    "fecha_actividad" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "action" VARCHAR(100) NOT NULL,
    "customer_name" VARCHAR(200),
    "details" JSONB DEFAULT '{}',
    "duration_ms" INTEGER,
    "ip_address" VARCHAR(45),
    "is_suspicious" BOOLEAN NOT NULL DEFAULT false,
    "payment_method" VARCHAR(50),
    "response_code" VARCHAR(10),
    "ticket_number" VARCHAR(50),
    "user_agent" TEXT,
    "workstation" VARCHAR(50),

    CONSTRAINT "log_actividades_pkey" PRIMARY KEY ("id_actividad")
);

-- CreateTable
CREATE TABLE "tepic_municipal"."permisos" (
    "id_permiso" SERIAL NOT NULL,
    "id_rol" INTEGER NOT NULL,
    "id_modulo_accion" INTEGER NOT NULL,
    "permitido" BOOLEAN NOT NULL DEFAULT true,
    "limitacion_monetaria" DECIMAL(15,2),
    "limitacion_horario" JSONB DEFAULT '{}',
    "limitacion_territorial" JSONB DEFAULT '{}',
    "requiere_autorizacion" BOOLEAN NOT NULL DEFAULT false,
    "nivel_autorizacion_requerido" VARCHAR(50),
    "condiciones_especiales" JSONB DEFAULT '{}',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "permisos_pkey" PRIMARY KEY ("id_permiso")
);

-- CreateTable
CREATE TABLE "tepic_municipal"."roles" (
    "id_rol" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(200),
    "categoria" VARCHAR(50),
    "nivel" VARCHAR(20),
    "departamento" VARCHAR(100),
    "prioridad_orden" INTEGER NOT NULL DEFAULT 1,
    "es_rol_principal" BOOLEAN NOT NULL DEFAULT false,
    "puede_ser_por_defecto" BOOLEAN NOT NULL DEFAULT true,
    "requiere_aprobacion" BOOLEAN NOT NULL DEFAULT false,
    "limites_generales" JSONB DEFAULT '{}',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id_rol")
);

-- CreateTable
CREATE TABLE "tepic_municipal"."sesiones" (
    "id_sesion" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "token" VARCHAR(255) NOT NULL,
    "id_rol_activo" INTEGER,
    "roles_disponibles" JSONB NOT NULL DEFAULT '[]',
    "contexto_actual" JSONB DEFAULT '{}',
    "inicio_automatico" BOOLEAN NOT NULL DEFAULT true,
    "historial_cambios" JSONB DEFAULT '[]',
    "fecha_inicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_expira" TIMESTAMP(3),
    "fecha_ultima_actividad" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "sesiones_pkey" PRIMARY KEY ("id_sesion")
);

-- CreateTable
CREATE TABLE "tepic_municipal"."usuario_roles" (
    "id_usuario_rol" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "id_rol" INTEGER NOT NULL,
    "prioridad_usuario" INTEGER NOT NULL DEFAULT 1,
    "es_rol_principal" BOOLEAN NOT NULL DEFAULT false,
    "id_horario_especifico" INTEGER,
    "contexto_especifico" JSONB DEFAULT '{}',
    "fecha_inicio" TIMESTAMP(3) NOT NULL,
    "fecha_fin" TIMESTAMP(3),
    "limites_personalizados" JSONB DEFAULT '{}',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_asignacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "autorizado_por" VARCHAR(26),

    CONSTRAINT "usuario_roles_pkey" PRIMARY KEY ("id_usuario_rol")
);

-- CreateTable
CREATE TABLE "tepic_municipal"."usuarios" (
    "id_usuario" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "numero_empleado" VARCHAR(20),
    "nombre_usuario" VARCHAR(50) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "apellido_paterno" VARCHAR(100) NOT NULL,
    "apellido_materno" VARCHAR(100),
    "curp" VARCHAR(18),
    "rfc" VARCHAR(13),
    "departamento" VARCHAR(100),
    "puesto" VARCHAR(100),
    "nivel" VARCHAR(20),
    "fecha_ingreso" TIMESTAMP(3),
    "id_horario_base" INTEGER NOT NULL,
    "id_rol_por_defecto" INTEGER,
    "telefono" VARCHAR(15),
    "extension" VARCHAR(10),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "jwt_secret" VARCHAR(255) NOT NULL,
    "telefono_secundario" VARCHAR(15),
    "celular" VARCHAR(15),

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."ley_ingresos" (
    "id_ley_ingresos" SERIAL NOT NULL,
    "anio_vigencia" INTEGER NOT NULL,
    "numero_ley" VARCHAR(50) NOT NULL,
    "fecha_aprobacion" DATE NOT NULL,
    "fecha_publicacion" DATE NOT NULL,
    "fecha_inicio_vigencia" DATE NOT NULL,
    "fecha_fin_vigencia" DATE NOT NULL,
    "numero_gaceta_municipal" VARCHAR(100),
    "numero_sesion_cabildo" VARCHAR(50),
    "numero_acta_cabildo" VARCHAR(50),
    "es_vigente" BOOLEAN NOT NULL DEFAULT false,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "ley_ingresos_pkey" PRIMARY KEY ("id_ley_ingresos")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."articulos_ley_ingresos" (
    "id_articulo_ley" SERIAL NOT NULL,
    "id_ley_ingresos" INTEGER NOT NULL,
    "numero_articulo" VARCHAR(20) NOT NULL,
    "fraccion" VARCHAR(20),
    "inciso" VARCHAR(10),
    "parrafo" VARCHAR(10),
    "titulo" VARCHAR(200),
    "texto_completo" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "articulos_ley_ingresos_pkey" PRIMARY KEY ("id_articulo_ley")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."valores_uma" (
    "id_valor_uma" SERIAL NOT NULL,
    "anio" INTEGER NOT NULL,
    "valor_diario" DECIMAL(8,2) NOT NULL,
    "valor_mensual" DECIMAL(10,2) NOT NULL,
    "valor_anual" DECIMAL(12,2) NOT NULL,
    "fecha_vigencia" DATE NOT NULL,
    "es_vigente" BOOLEAN NOT NULL DEFAULT false,
    "diario_oficial" VARCHAR(100),
    "fecha_publicacion_d_o_f" DATE,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "valores_uma_pkey" PRIMARY KEY ("id_valor_uma")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."tipos_adeudo" (
    "id_tipo_adeudo" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "clasificacion_ingreso" VARCHAR(50) NOT NULL,
    "cuenta_contable" VARCHAR(20),
    "permite_descuentos" BOOLEAN NOT NULL DEFAULT true,
    "permite_reincidencia" BOOLEAN NOT NULL DEFAULT false,
    "requiere_vehiculo" BOOLEAN NOT NULL DEFAULT false,
    "requiere_propiedad" BOOLEAN NOT NULL DEFAULT false,
    "requiere_negocio" BOOLEAN NOT NULL DEFAULT false,
    "genera_recargos" BOOLEAN NOT NULL DEFAULT true,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "tipos_adeudo_pkey" PRIMARY KEY ("id_tipo_adeudo")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."estados_adeudo" (
    "id_estado" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "es_estado_final" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "estados_adeudo_pkey" PRIMARY KEY ("id_estado")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."fundamentos_legales" (
    "id_fundamento" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(200) NOT NULL,
    "descripcion" TEXT,
    "articulo_completo" TEXT,
    "tipo_fundamento" VARCHAR(50) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "fundamentos_legales_pkey" PRIMARY KEY ("id_fundamento")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."conceptos_adeudo" (
    "id_concepto" SERIAL NOT NULL,
    "id_tipo_adeudo" INTEGER NOT NULL,
    "id_ley_ingresos" INTEGER NOT NULL,
    "id_articulo_ley" INTEGER NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(200) NOT NULL,
    "descripcion" TEXT,
    "periodo_vigencia" INTEGER NOT NULL,
    "tipo_calculo" VARCHAR(20) NOT NULL,
    "id_valor_uma" INTEGER,
    "uma_minimo" DECIMAL(8,2),
    "uma_maximo" DECIMAL(8,2),
    "monto_fijo" DECIMAL(10,2),
    "porcentaje" DECIMAL(5,4),
    "monto_minimo" DECIMAL(10,2),
    "monto_maximo" DECIMAL(10,2),
    "unidad_medida" VARCHAR(50),
    "tarifa_por_unidad" DECIMAL(10,4),
    "dias_prescripcion" INTEGER NOT NULL DEFAULT 365,
    "porcentaje_recargos" DECIMAL(5,2) NOT NULL DEFAULT 2,
    "id_fundamento_legal" INTEGER NOT NULL,
    "vigente" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,
    "aplica_uma_min" BOOLEAN,
    "es_capturable" BOOLEAN,

    CONSTRAINT "conceptos_adeudo_pkey" PRIMARY KEY ("id_concepto")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."oficiales" (
    "id_oficial" SERIAL NOT NULL,
    "numero_oficial" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "apellido_paterno" VARCHAR(100) NOT NULL,
    "apellido_materno" VARCHAR(100),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "oficiales_pkey" PRIMARY KEY ("id_oficial")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."patrullas" (
    "id_patrulla" SERIAL NOT NULL,
    "numero_patrulla" VARCHAR(20) NOT NULL,
    "placas" VARCHAR(20),
    "modelo" VARCHAR(50),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "patrullas_pkey" PRIMARY KEY ("id_patrulla")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."marcas_vehiculo" (
    "id_marca" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "marcas_vehiculo_pkey" PRIMARY KEY ("id_marca")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."submarcas_vehiculo" (
    "id_submarca" SERIAL NOT NULL,
    "id_marca" INTEGER NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "submarcas_vehiculo_pkey" PRIMARY KEY ("id_submarca")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."modelos_vehiculo" (
    "id_modelo" SERIAL NOT NULL,
    "id_submarca" INTEGER NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "modelos_vehiculo_pkey" PRIMARY KEY ("id_modelo")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."anios_vehiculo" (
    "id_anio" SERIAL NOT NULL,
    "anio" INTEGER NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "anios_vehiculo_pkey" PRIMARY KEY ("id_anio")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."colores_vehiculo" (
    "id_color" SERIAL NOT NULL,
    "codigo" VARCHAR(10) NOT NULL,
    "nombre" VARCHAR(50) NOT NULL,
    "codigo_hex" VARCHAR(7),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "colores_vehiculo_pkey" PRIMARY KEY ("id_color")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."tipos_vehiculo" (
    "id_tipo_vehiculo" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "requiere_licencia_especial" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "tipos_vehiculo_pkey" PRIMARY KEY ("id_tipo_vehiculo")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."usos_vehiculo" (
    "id_uso_vehiculo" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "requiere_permiso_especial" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "usos_vehiculo_pkey" PRIMARY KEY ("id_uso_vehiculo")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."entidades_federativas" (
    "id_entidad" SERIAL NOT NULL,
    "codigo" VARCHAR(5) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "abreviacion" VARCHAR(10),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "entidades_federativas_pkey" PRIMARY KEY ("id_entidad")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."estados" (
    "id_estado" SERIAL NOT NULL,
    "nombre_estado" VARCHAR(100) NOT NULL,
    "clave_estado" VARCHAR(5) NOT NULL,
    "abreviatura" VARCHAR(10),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "estados_pkey" PRIMARY KEY ("id_estado")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."objetos_retiro" (
    "id_objeto_retiro" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "requiere_inventario" BOOLEAN NOT NULL DEFAULT true,
    "requiere_yarda" BOOLEAN NOT NULL DEFAULT false,
    "requiere_grua" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "objetos_retiro_pkey" PRIMARY KEY ("id_objeto_retiro")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."yardas" (
    "id_yarda" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "direccion" TEXT,
    "telefono" VARCHAR(20),
    "encargado" VARCHAR(100),
    "capacidad_maxima" INTEGER,
    "tarifa_diaria" DECIMAL(8,2),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "yardas_pkey" PRIMARY KEY ("id_yarda")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."gruas" (
    "id_grua" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "placas" VARCHAR(20),
    "operador" VARCHAR(100),
    "telefono" VARCHAR(20),
    "capacidad_toneladas" DECIMAL(5,2),
    "tarifa_servicio" DECIMAL(8,2),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "gruas_pkey" PRIMARY KEY ("id_grua")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."canales_registro" (
    "id_canal_registro" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "tipo_canal" VARCHAR(30) NOT NULL,
    "requiere_sincronizacion" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "canales_registro_pkey" PRIMARY KEY ("id_canal_registro")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."categorias_evidencia" (
    "id_categoria_evidencia" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(250),
    "es_publico" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "categorias_evidencia_pkey" PRIMARY KEY ("id_categoria_evidencia")
);

-- CreateTable
CREATE TABLE "catalogos_schema"."terminales" (
    "id_terminal" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "tipo_terminal" VARCHAR(30) NOT NULL,
    "numero_serie" VARCHAR(100),
    "mac_address" VARCHAR(17),
    "ip_asignada" VARCHAR(15),
    "ubicacion_fisica" VARCHAR(200),
    "id_caja" INTEGER,
    "id_usuario_asignado" INTEGER,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "fecha_ultima_conexion" TIMESTAMP(3),
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "terminales_pkey" PRIMARY KEY ("id_terminal")
);

-- CreateTable
CREATE TABLE "padrones_schema"."contribuyentes" (
    "id_contribuyente" SERIAL NOT NULL,
    "cuenta_m_x" VARCHAR(100),
    "token_llave_mexico" TEXT,
    "tipo_persona" VARCHAR(10) NOT NULL,
    "nombre" VARCHAR(100),
    "apellido_paterno" VARCHAR(100),
    "apellido_materno" VARCHAR(100),
    "razon_social" VARCHAR(300),
    "fecha_nacimiento" DATE,
    "genero" VARCHAR(10),
    "curp" VARCHAR(18),
    "rfc" VARCHAR(13),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_actualizacion" INTEGER,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "contribuyentes_pkey" PRIMARY KEY ("id_contribuyente")
);

-- CreateTable
CREATE TABLE "padrones_schema"."datos_fiscales_contribuyentes" (
    "id_datos_fiscales" SERIAL NOT NULL,
    "id_contribuyente" INTEGER NOT NULL,
    "regimen_fiscal" VARCHAR(10),
    "actividad_economica" VARCHAR(200),
    "fecha_inicio_operaciones" DATE,
    "estatus_s_a_t" VARCHAR(20),
    "fecha_ultima_validacion_s_a_t" TIMESTAMP(3),
    "respuesta_validacion_s_a_t" JSONB,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_actualizacion" INTEGER,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "datos_fiscales_contribuyentes_pkey" PRIMARY KEY ("id_datos_fiscales")
);

-- CreateTable
CREATE TABLE "padrones_schema"."direcciones_contribuyentes" (
    "id_direccion" SERIAL NOT NULL,
    "id_contribuyente" INTEGER NOT NULL,
    "tipo_direccion" VARCHAR(20) NOT NULL,
    "calle" VARCHAR(200),
    "numero_exterior" VARCHAR(20),
    "numero_interior" VARCHAR(20),
    "colonia" VARCHAR(100),
    "municipio" VARCHAR(100),
    "estado" VARCHAR(100),
    "codigo_postal" VARCHAR(10),
    "pais" VARCHAR(50) DEFAULT 'México',
    "referencias" TEXT,
    "es_principal" BOOLEAN NOT NULL DEFAULT false,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "direcciones_contribuyentes_pkey" PRIMARY KEY ("id_direccion")
);

-- CreateTable
CREATE TABLE "padrones_schema"."contactos_contribuyentes" (
    "id_contacto" SERIAL NOT NULL,
    "id_contribuyente" INTEGER NOT NULL,
    "tipo_contacto" VARCHAR(20) NOT NULL,
    "valor_contacto" VARCHAR(100) NOT NULL,
    "es_principal" BOOLEAN NOT NULL DEFAULT false,
    "validado" BOOLEAN NOT NULL DEFAULT false,
    "fecha_validacion" TIMESTAMP(3),
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "contactos_contribuyentes_pkey" PRIMARY KEY ("id_contacto")
);

-- CreateTable
CREATE TABLE "padrones_schema"."vehiculos_oficiales" (
    "id_vehiculo_oficial" SERIAL NOT NULL,
    "id_contribuyente" INTEGER,
    "placa_vehiculo" VARCHAR(20) NOT NULL,
    "vin" VARCHAR(17),
    "numero_serie" VARCHAR(50),
    "numero_motor" VARCHAR(50),
    "id_marca" INTEGER,
    "id_submarca" INTEGER,
    "id_modelo" INTEGER,
    "id_anio" INTEGER,
    "id_color" INTEGER,
    "id_tipo_vehiculo" INTEGER,
    "id_uso_vehiculo" INTEGER,
    "id_entidad_expedicion" INTEGER,
    "vigencia_documento" DATE,
    "numero_tarjeta_circulacion" VARCHAR(50),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "observaciones" TEXT,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_actualizacion" INTEGER,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "vehiculos_oficiales_pkey" PRIMARY KEY ("id_vehiculo_oficial")
);

-- CreateTable
CREATE TABLE "adeudos_schema"."adeudos" (
    "id_adeudo" SERIAL NOT NULL,
    "folio" VARCHAR(50) NOT NULL,
    "id_tipo_adeudo" INTEGER NOT NULL,
    "id_contribuyente" INTEGER NOT NULL,
    "tipo_origen" VARCHAR(20) NOT NULL,
    "id_origen" INTEGER NOT NULL,
    "fecha_generacion" TIMESTAMP(3) NOT NULL,
    "periodo_facturado" VARCHAR(20),
    "fecha_vencimiento" DATE,
    "valor_base" DECIMAL(12,2),
    "unidades_medida" DECIMAL(10,2),
    "parametros_calculo_j_s_o_n" JSONB,
    "id_estado" INTEGER NOT NULL,
    "fecha_prescripcion" DATE,
    "motivo_cancelacion" TEXT,
    "fecha_cancelacion" TIMESTAMP(3),
    "id_usuario_cancelo" INTEGER,
    "observaciones" TEXT,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "adeudos_pkey" PRIMARY KEY ("id_adeudo")
);

-- CreateTable
CREATE TABLE "adeudos_schema"."adeudo_conceptos" (
    "id_adeudo_concepto" SERIAL NOT NULL,
    "id_adeudo" INTEGER NOT NULL,
    "id_concepto" INTEGER NOT NULL,
    "uma_aplicada" DECIMAL(8,2),
    "monto_fijo_aplicado" DECIMAL(10,2),
    "porcentaje_aplicado" DECIMAL(5,4),
    "unidades_aplicadas" DECIMAL(10,2),
    "tarifa_aplicada" DECIMAL(10,4),
    "monto_calculado" DECIMAL(12,2) NOT NULL,
    "observaciones" TEXT,
    "fecha_aplicacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "adeudo_conceptos_pkey" PRIMARY KEY ("id_adeudo_concepto")
);

-- CreateTable
CREATE TABLE "infracciones_schema"."tipos_infraccion" (
    "id_tipo_infraccion" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "requiere_vehiculo" BOOLEAN NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "tipos_infraccion_pkey" PRIMARY KEY ("id_tipo_infraccion")
);

-- CreateTable
CREATE TABLE "infracciones_schema"."direcciones_infracciones" (
    "id_direccion_infraccion" SERIAL NOT NULL,
    "calle" VARCHAR(200),
    "numero_exterior" VARCHAR(20),
    "colonia" VARCHAR(100),
    "municipio" VARCHAR(100),
    "estado" VARCHAR(100),
    "codigo_postal" VARCHAR(10),
    "entre_calle1" VARCHAR(200),
    "entre_calle2" VARCHAR(200),
    "referencias" TEXT,
    "latitud" DECIMAL(10,8),
    "longitud" DECIMAL(11,8),
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "direcciones_infracciones_pkey" PRIMARY KEY ("id_direccion_infraccion")
);

-- CreateTable
CREATE TABLE "infracciones_schema"."infractores_no_registrados" (
    "id_infractor_no_registrado" SERIAL NOT NULL,
    "nombre_completo" VARCHAR(300) NOT NULL,
    "telefono" VARCHAR(20),
    "correo" VARCHAR(100),
    "tipo_identificacion" VARCHAR(50),
    "numero_identificacion" VARCHAR(50),
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "infractores_no_registrados_pkey" PRIMARY KEY ("id_infractor_no_registrado")
);

-- CreateTable
CREATE TABLE "infracciones_schema"."vehiculos_infraccion" (
    "id_vehiculo_infraccion" SERIAL NOT NULL,
    "tipo_identificacion" VARCHAR(20) NOT NULL,
    "placa_capturada" VARCHAR(20),
    "numero_permiso" VARCHAR(50),
    "numero_economico" VARCHAR(50),
    "marca_capturada" VARCHAR(100),
    "submarca_capturada" VARCHAR(100),
    "modelo_capturado" VARCHAR(100),
    "anio_capturado" INTEGER,
    "color_capturado" VARCHAR(50),
    "tipo_vehiculo_capturado" VARCHAR(50),
    "vin" VARCHAR(17),
    "anio_permiso" INTEGER,
    "lugar_expedicion" VARCHAR(100),
    "tipo_servicio" VARCHAR(20),
    "uso_vehiculo_capturado" VARCHAR(100),
    "id_marca_normalizada" INTEGER,
    "id_submarca_normalizada" INTEGER,
    "id_modelo_normalizado" INTEGER,
    "id_anio_normalizado" INTEGER,
    "id_color_normalizado" INTEGER,
    "id_tipo_vehiculo_normalizado" INTEGER,
    "id_uso_vehiculo_normalizado" INTEGER,
    "id_estado_expedicion" INTEGER,
    "estado_normalizacion" VARCHAR(20) DEFAULT 'pendiente',
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,
    "observaciones" TEXT,

    CONSTRAINT "vehiculos_infraccion_pkey" PRIMARY KEY ("id_vehiculo_infraccion")
);

-- CreateTable
CREATE TABLE "infracciones_schema"."infracciones" (
    "id_infraccion" SERIAL NOT NULL,
    "folio" VARCHAR(50) NOT NULL,
    "id_contribuyente" INTEGER,
    "id_infractor_no_registrado" INTEGER,
    "id_tipo_infraccion" INTEGER NOT NULL,
    "id_vehiculo_oficial" INTEGER,
    "id_vehiculo_infraccion" INTEGER,
    "fecha_hora" TIMESTAMP(3) NOT NULL,
    "id_direccion_infraccion" INTEGER,
    "acta_p_d_f" TEXT,
    "tiene_evidencia_fotografica" BOOLEAN NOT NULL DEFAULT false,
    "cantidad_fotografias" INTEGER NOT NULL DEFAULT 0,
    "id_oficial" INTEGER NOT NULL,
    "id_patrulla" INTEGER,
    "id_canal_registro" INTEGER NOT NULL,
    "id_terminal" INTEGER,
    "fecha_sincronizacion" TIMESTAMP(3),
    "estado_sincronizacion" VARCHAR(20) DEFAULT 'sincronizado',
    "tiene_mal_comportamiento" BOOLEAN NOT NULL DEFAULT false,
    "motivo_mal_comportamiento" TEXT,
    "fecha_mal_comportamiento" TIMESTAMP(3),
    "id_usuario_mal_comportamiento" INTEGER,
    "id_estado" INTEGER NOT NULL,
    "motivo_cancelacion" TEXT,
    "fecha_cancelacion" TIMESTAMP(3),
    "id_usuario_cancelo" INTEGER,
    "monto_infraccion" DECIMAL(10,2),
    "monto_con_descuento" DECIMAL(10,2),
    "porcentaje_descuento_aplicado" DECIMAL(5,2) DEFAULT 0,
    "fecha_limite_pronto_pago" DATE,
    "notificacion_enviada" BOOLEAN NOT NULL DEFAULT false,
    "fecha_notificacion" TIMESTAMP(3),
    "medio_notificacion" VARCHAR(20),
    "intentos_notificacion" INTEGER NOT NULL DEFAULT 0,
    "observaciones_infraccion" TEXT,
    "observaciones_infractor" TEXT,
    "observaciones_vehiculo" TEXT,
    "observaciones_generales" TEXT,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,
    "folio_boleta" VARCHAR(50),
    "prueba_alcoholemia" BOOLEAN,
    "resultado_prueba_alcoholemia" VARCHAR(50),

    CONSTRAINT "infracciones_pkey" PRIMARY KEY ("id_infraccion")
);

-- CreateTable
CREATE TABLE "infracciones_schema"."evidencias_infraccion" (
    "id_evidencia" SERIAL NOT NULL,
    "id_infraccion" INTEGER NOT NULL,
    "tipo_evidencia" VARCHAR(20) NOT NULL DEFAULT 'fotografia',
    "url_archivo" TEXT NOT NULL,
    "url_thumbnail" TEXT,
    "nombre_archivo" VARCHAR(255) NOT NULL,
    "tamano_bytes" BIGINT,
    "formato_archivo" VARCHAR(10),
    "ancho_pixeles" INTEGER,
    "alto_pixeles" INTEGER,
    "descripcion" TEXT,
    "orden_visualizacion" INTEGER NOT NULL DEFAULT 1,
    "fecha_captura" TIMESTAMP(3),
    "dispositivo_captura" VARCHAR(100),
    "estado_revision" VARCHAR(20) DEFAULT 'pendiente',
    "motivo_rechazo" TEXT,
    "fecha_revision" TIMESTAMP(3),
    "id_usuario_revision" INTEGER,
    "hash_archivo" VARCHAR(64),
    "es_original" BOOLEAN NOT NULL DEFAULT true,
    "id_evidencia_original" INTEGER,
    "latitud_exif" DECIMAL(10,8),
    "longitud_exif" DECIMAL(11,8),
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,
    "id_categoria_evidencia" INTEGER,

    CONSTRAINT "evidencias_infraccion_pkey" PRIMARY KEY ("id_evidencia")
);

-- CreateTable
CREATE TABLE "infracciones_schema"."infraccion_conceptos" (
    "id_infraccion_concepto" SERIAL NOT NULL,
    "id_infraccion" INTEGER NOT NULL,
    "id_concepto" INTEGER NOT NULL,
    "uma_aplicada" DECIMAL(8,2) NOT NULL,
    "observaciones" TEXT,
    "fecha_aplicacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "infraccion_conceptos_pkey" PRIMARY KEY ("id_infraccion_concepto")
);

-- CreateTable
CREATE TABLE "infracciones_schema"."retiros" (
    "id_retiro" SERIAL NOT NULL,
    "id_infraccion" INTEGER NOT NULL,
    "folio_retiro" VARCHAR(50) NOT NULL,
    "id_fundamento_legal" INTEGER NOT NULL,
    "id_objeto_retiro" INTEGER NOT NULL,
    "fecha_retiro" TIMESTAMP(3) NOT NULL,
    "id_oficial_retiro" INTEGER NOT NULL,
    "id_yarda" INTEGER,
    "id_grua" INTEGER,
    "fecha_ingreso_yarda" TIMESTAMP(3),
    "numero_guia_grua" VARCHAR(50),
    "inventario_bienes" TEXT NOT NULL,
    "estado_bienes" TEXT,
    "observaciones_retiro" TEXT,
    "nombre_responsable_vehiculo" VARCHAR(300),
    "firma_responsable" TEXT,
    "nombre_testigo1" VARCHAR(300),
    "firma_testigo1" TEXT,
    "nombre_testigo2" VARCHAR(300),
    "firma_testigo2" TEXT,
    "estado_retiro" VARCHAR(20) DEFAULT 'retirado',
    "fecha_liberacion" TIMESTAMP(3),
    "monto_liberacion" DECIMAL(10,2),
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "retiros_pkey" PRIMARY KEY ("id_retiro")
);

-- CreateTable
CREATE TABLE "pagos_schema"."metodos_pago" (
    "id_metodo_pago" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "requiere_validacion" BOOLEAN NOT NULL DEFAULT false,
    "requiere_referencia" BOOLEAN NOT NULL DEFAULT false,
    "procesamiento" VARCHAR(30) NOT NULL DEFAULT 'inmediato',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "metodos_pago_pkey" PRIMARY KEY ("id_metodo_pago")
);

-- CreateTable
CREATE TABLE "pagos_schema"."cajas" (
    "id_caja" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "ubicacion" VARCHAR(200),
    "tipo_ventanilla" VARCHAR(30) NOT NULL DEFAULT 'presencial',
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "cajas_pkey" PRIMARY KEY ("id_caja")
);

-- CreateTable
CREATE TABLE "pagos_schema"."pagos" (
    "id_pago" SERIAL NOT NULL,
    "folio_pago" VARCHAR(50) NOT NULL,
    "id_metodo_pago" INTEGER NOT NULL,
    "id_caja" INTEGER NOT NULL,
    "id_terminal" INTEGER,
    "id_contribuyente" INTEGER NOT NULL,
    "id_tipo_adeudo" INTEGER,
    "subtotal" DECIMAL(12,2) NOT NULL,
    "descuentos" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "recargos" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(12,2) NOT NULL,
    "fecha_pago" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "referencia_pago" VARCHAR(100),
    "clave_cobro" VARCHAR(100),
    "detalle_respuesta_pago" JSONB,
    "observaciones" TEXT,
    "id_usuario_cajero" INTEGER NOT NULL,
    "estado_pago" VARCHAR(20) NOT NULL DEFAULT 'procesado',
    "fecha_cancelacion" TIMESTAMP(3),
    "motivo_cancelacion" TEXT,
    "id_usuario_cancelo" INTEGER,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "pagos_pkey" PRIMARY KEY ("id_pago")
);

-- CreateTable
CREATE TABLE "pagos_schema"."detalles_pago" (
    "id_detalle_pago" SERIAL NOT NULL,
    "id_pago" INTEGER NOT NULL,
    "id_adeudo" INTEGER NOT NULL,
    "cantidad" INTEGER NOT NULL DEFAULT 1,
    "monto_original" DECIMAL(12,2) NOT NULL,
    "descuento_aplicado" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "recargo_aplicado" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "monto_final" DECIMAL(12,2) NOT NULL,
    "id_valor_uma" INTEGER,
    "descripcion" VARCHAR(300),
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "detalles_pago_pkey" PRIMARY KEY ("id_detalle_pago")
);

-- CreateTable
CREATE TABLE "descuentos_schema"."descuentos" (
    "id_descuento" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "tipo_descuento" VARCHAR(30) NOT NULL,
    "tipo_calculo" VARCHAR(20) NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "valor_maximo" DECIMAL(10,2),
    "valor_minimo" DECIMAL(10,2),
    "requiere_validacion" BOOLEAN NOT NULL DEFAULT false,
    "requiere_documentacion" BOOLEAN NOT NULL DEFAULT false,
    "requiere_autorizacion" BOOLEAN NOT NULL DEFAULT false,
    "nivel_autorizacion_requerido" VARCHAR(50),
    "fecha_inicio_vigencia" DATE,
    "fecha_fin_vigencia" DATE,
    "dias_aplicacion" INTEGER,
    "aplicable_automaticamente" BOOLEAN NOT NULL DEFAULT false,
    "aplicable_manualmente" BOOLEAN NOT NULL DEFAULT true,
    "acumulable_con_otros" BOOLEAN NOT NULL DEFAULT true,
    "prioridad_aplicacion" INTEGER NOT NULL DEFAULT 1,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_actualizacion" INTEGER,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "descuentos_pkey" PRIMARY KEY ("id_descuento")
);

-- CreateTable
CREATE TABLE "descuentos_schema"."tipo_adeudo_descuento" (
    "id_tipo_adeudo_descuento" SERIAL NOT NULL,
    "id_tipo_adeudo" INTEGER NOT NULL,
    "id_descuento" INTEGER NOT NULL,
    "aplica_automaticamente" BOOLEAN NOT NULL DEFAULT false,
    "prioridad_especifica" INTEGER NOT NULL DEFAULT 1,
    "condiciones_especiales" JSONB,
    "parametros_especificos" JSONB,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_configuracion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_configuracion" INTEGER NOT NULL,
    "id_usuario_actualizacion" INTEGER,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "tipo_adeudo_descuento_pkey" PRIMARY KEY ("id_tipo_adeudo_descuento")
);

-- CreateTable
CREATE TABLE "descuentos_schema"."concepto_descuento" (
    "id_concepto_descuento" SERIAL NOT NULL,
    "id_concepto" INTEGER NOT NULL,
    "id_descuento" INTEGER NOT NULL,
    "aplica_automaticamente" BOOLEAN NOT NULL DEFAULT false,
    "prioridad_especifica" INTEGER NOT NULL DEFAULT 1,
    "condiciones_especiales" JSONB,
    "parametros_especificos" JSONB,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_configuracion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_configuracion" INTEGER NOT NULL,
    "id_usuario_actualizacion" INTEGER,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "concepto_descuento_pkey" PRIMARY KEY ("id_concepto_descuento")
);

-- CreateTable
CREATE TABLE "descuentos_schema"."descuentos_aplicados" (
    "id_descuento_aplicado" SERIAL NOT NULL,
    "id_adeudo" INTEGER NOT NULL,
    "id_descuento" INTEGER NOT NULL,
    "id_pago" INTEGER,
    "nombre_descuento" VARCHAR(100) NOT NULL,
    "tipo_descuento" VARCHAR(30) NOT NULL,
    "tipo_calculo" VARCHAR(20) NOT NULL,
    "valor_configuracion" DECIMAL(10,2) NOT NULL,
    "monto_base_para_descuento" DECIMAL(12,2) NOT NULL,
    "porcentaje_aplicado" DECIMAL(5,2),
    "monto_fijo_aplicado" DECIMAL(10,2),
    "monto_descuento_final" DECIMAL(12,2) NOT NULL,
    "aplicado_automaticamente" BOOLEAN NOT NULL DEFAULT false,
    "requirio_autorizacion" BOOLEAN NOT NULL DEFAULT false,
    "id_usuario_autorizo" INTEGER,
    "motivo_aplicacion" TEXT,
    "documentacion_soporte" TEXT,
    "validaciones_requeridas" JSONB,
    "validaciones_completadas" JSONB,
    "fecha_aplicacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_aplicacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "descuentos_aplicados_pkey" PRIMARY KEY ("id_descuento_aplicado")
);

-- CreateTable
CREATE TABLE "reincidencias_schema"."configuracion_reincidencias" (
    "id_config_reincidencia" SERIAL NOT NULL,
    "id_concepto" INTEGER NOT NULL,
    "numero_reincidencia" INTEGER NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "periodo_evaluacion_dias" INTEGER NOT NULL,
    "tipo_accion" VARCHAR(30) NOT NULL,
    "valor_accion" DECIMAL(10,2),
    "bloquea_descuentos" BOOLEAN NOT NULL DEFAULT false,
    "requiere_comparecencia" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "configuracion_reincidencias_pkey" PRIMARY KEY ("id_config_reincidencia")
);

-- CreateTable
CREATE TABLE "facturacion_schema"."receptores_facturacion" (
    "id_receptor" SERIAL NOT NULL,
    "correo_electronico" VARCHAR(255) NOT NULL,
    "rfc" VARCHAR(13) NOT NULL,
    "nombre_razon_social" VARCHAR(255) NOT NULL,
    "regimen_fiscal" VARCHAR(10) NOT NULL,
    "codigo_postal" VARCHAR(5) NOT NULL,
    "uso_c_f_d_i" VARCHAR(10) NOT NULL,
    "calle" VARCHAR(200),
    "numero_exterior" VARCHAR(20),
    "numero_interior" VARCHAR(20),
    "colonia" VARCHAR(100),
    "municipio" VARCHAR(100),
    "estado" VARCHAR(100),
    "id_contribuyente" INTEGER,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "receptores_facturacion_pkey" PRIMARY KEY ("id_receptor")
);

-- CreateTable
CREATE TABLE "facturacion_schema"."facturas" (
    "id_factura" SERIAL NOT NULL,
    "uuid" VARCHAR(36) NOT NULL,
    "serie" VARCHAR(10),
    "folio" VARCHAR(20) NOT NULL,
    "id_receptor_facturacion" INTEGER NOT NULL,
    "rfc_receptor" VARCHAR(13) NOT NULL,
    "nombre_receptor" VARCHAR(255) NOT NULL,
    "domicilio_fiscal_receptor" VARCHAR(5) NOT NULL,
    "regimen_fiscal_receptor" VARCHAR(10) NOT NULL,
    "uso_c_f_d_i" VARCHAR(10) NOT NULL,
    "sub_total" DECIMAL(10,2) NOT NULL,
    "descuento" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(10,2) NOT NULL,
    "forma_pago" VARCHAR(10) NOT NULL,
    "metodo_pago" VARCHAR(10) NOT NULL DEFAULT 'PUE',
    "exportacion" VARCHAR(5) NOT NULL DEFAULT '01',
    "fecha_emision" TIMESTAMP(3) NOT NULL,
    "fecha_timbrado" TIMESTAMP(3),
    "xml_url" VARCHAR(500),
    "pdf_url" VARCHAR(500),
    "estado" VARCHAR(20) NOT NULL DEFAULT 'timbrada',
    "fecha_cancelacion" TIMESTAMP(3),
    "observaciones" TEXT,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,

    CONSTRAINT "facturas_pkey" PRIMARY KEY ("id_factura")
);

-- CreateTable
CREATE TABLE "facturacion_schema"."conceptos_factura" (
    "id_concepto_factura" SERIAL NOT NULL,
    "id_factura" INTEGER NOT NULL,
    "clave_prod_serv" VARCHAR(8) NOT NULL,
    "clave_unidad" VARCHAR(10) NOT NULL,
    "cantidad" DECIMAL(10,2) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "valor_unitario" DECIMAL(10,4) NOT NULL,
    "importe" DECIMAL(10,2) NOT NULL,
    "objeto_imp" VARCHAR(5) NOT NULL DEFAULT '02',
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conceptos_factura_pkey" PRIMARY KEY ("id_concepto_factura")
);

-- CreateTable
CREATE TABLE "facturacion_schema"."facturas_adeudos" (
    "id_factura_adeudo" SERIAL NOT NULL,
    "id_factura" INTEGER NOT NULL,
    "origen_adeudo" VARCHAR(50) NOT NULL,
    "id_adeudo" INTEGER NOT NULL,
    "folio_adeudo" VARCHAR(100),
    "monto_facturado" DECIMAL(10,2) NOT NULL,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "facturas_adeudos_pkey" PRIMARY KEY ("id_factura_adeudo")
);

-- CreateTable
CREATE TABLE "public"."assistant_page_embeddings" (
    "id" SERIAL NOT NULL,
    "page_path" VARCHAR(500) NOT NULL,
    "page_title" VARCHAR(200),
    "content_hash" VARCHAR(64) NOT NULL,
    "embedding" TEXT NOT NULL,
    "metadata" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assistant_page_embeddings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."assistant_user_activities" (
    "id" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "activity_type" VARCHAR(50) NOT NULL,
    "page_path" VARCHAR(500) NOT NULL,
    "action" VARCHAR(100),
    "duration_ms" INTEGER,
    "metadata" JSONB DEFAULT '{}',
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assistant_user_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."assistant_alert_rules" (
    "id" SERIAL NOT NULL,
    "rule_name" VARCHAR(100) NOT NULL,
    "rule_type" VARCHAR(50) NOT NULL,
    "condition" JSONB NOT NULL,
    "threshold" JSONB,
    "priority" VARCHAR(20) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assistant_alert_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."assistant_alerts" (
    "id" SERIAL NOT NULL,
    "id_usuario" INTEGER,
    "id_rule" INTEGER NOT NULL,
    "alert_type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "message" TEXT NOT NULL,
    "priority" VARCHAR(20) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "metadata" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "read_at" TIMESTAMP(3),
    "dismissed_at" TIMESTAMP(3),

    CONSTRAINT "assistant_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."assistant_insights" (
    "id" SERIAL NOT NULL,
    "insight_type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "priority" VARCHAR(20) NOT NULL,
    "valid_from" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "valid_until" TIMESTAMP(3),
    "metadata" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assistant_insights_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "empresas_codigo_key" ON "global_sistema"."empresas"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "horarios_codigo_key" ON "global_sistema"."horarios"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "modulo_acciones_id_modulo_codigo_key" ON "global_sistema"."modulo_acciones"("id_modulo", "codigo");

-- CreateIndex
CREATE UNIQUE INDEX "modulos_codigo_key" ON "global_sistema"."modulos"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "planes_codigo_key" ON "global_sistema"."planes"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "activity_config_key_key" ON "tepic_municipal"."activity_config"("key");

-- CreateIndex
CREATE UNIQUE INDEX "permisos_id_rol_id_modulo_accion_key" ON "tepic_municipal"."permisos"("id_rol", "id_modulo_accion");

-- CreateIndex
CREATE UNIQUE INDEX "roles_codigo_key" ON "tepic_municipal"."roles"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "sesiones_token_key" ON "tepic_municipal"."sesiones"("token");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_numero_empleado_key" ON "tepic_municipal"."usuarios"("numero_empleado");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_nombre_usuario_key" ON "tepic_municipal"."usuarios"("nombre_usuario");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "tepic_municipal"."usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_curp_key" ON "tepic_municipal"."usuarios"("curp");

-- CreateIndex
CREATE UNIQUE INDEX "ley_ingresos_anio_vigencia_key" ON "catalogos_schema"."ley_ingresos"("anio_vigencia");

-- CreateIndex
CREATE INDEX "ley_ingresos_es_vigente_idx" ON "catalogos_schema"."ley_ingresos"("es_vigente");

-- CreateIndex
CREATE INDEX "ley_ingresos_anio_vigencia_idx" ON "catalogos_schema"."ley_ingresos"("anio_vigencia");

-- CreateIndex
CREATE INDEX "articulos_ley_ingresos_id_ley_ingresos_idx" ON "catalogos_schema"."articulos_ley_ingresos"("id_ley_ingresos");

-- CreateIndex
CREATE INDEX "articulos_ley_ingresos_numero_articulo_idx" ON "catalogos_schema"."articulos_ley_ingresos"("numero_articulo");

-- CreateIndex
CREATE UNIQUE INDEX "articulos_ley_ingresos_id_ley_ingresos_numero_articulo_frac_key" ON "catalogos_schema"."articulos_ley_ingresos"("id_ley_ingresos", "numero_articulo", "fraccion", "inciso", "parrafo");

-- CreateIndex
CREATE UNIQUE INDEX "valores_uma_anio_key" ON "catalogos_schema"."valores_uma"("anio");

-- CreateIndex
CREATE INDEX "valores_uma_es_vigente_idx" ON "catalogos_schema"."valores_uma"("es_vigente");

-- CreateIndex
CREATE INDEX "valores_uma_anio_idx" ON "catalogos_schema"."valores_uma"("anio");

-- CreateIndex
CREATE UNIQUE INDEX "tipos_adeudo_codigo_key" ON "catalogos_schema"."tipos_adeudo"("codigo");

-- CreateIndex
CREATE INDEX "tipos_adeudo_clasificacion_ingreso_idx" ON "catalogos_schema"."tipos_adeudo"("clasificacion_ingreso");

-- CreateIndex
CREATE INDEX "tipos_adeudo_codigo_idx" ON "catalogos_schema"."tipos_adeudo"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "estados_adeudo_codigo_key" ON "catalogos_schema"."estados_adeudo"("codigo");

-- CreateIndex
CREATE INDEX "estados_adeudo_codigo_idx" ON "catalogos_schema"."estados_adeudo"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "fundamentos_legales_codigo_key" ON "catalogos_schema"."fundamentos_legales"("codigo");

-- CreateIndex
CREATE INDEX "fundamentos_legales_codigo_idx" ON "catalogos_schema"."fundamentos_legales"("codigo");

-- CreateIndex
CREATE INDEX "fundamentos_legales_tipo_fundamento_idx" ON "catalogos_schema"."fundamentos_legales"("tipo_fundamento");

-- CreateIndex
CREATE INDEX "conceptos_adeudo_id_tipo_adeudo_idx" ON "catalogos_schema"."conceptos_adeudo"("id_tipo_adeudo");

-- CreateIndex
CREATE INDEX "conceptos_adeudo_id_ley_ingresos_idx" ON "catalogos_schema"."conceptos_adeudo"("id_ley_ingresos");

-- CreateIndex
CREATE INDEX "conceptos_adeudo_id_articulo_ley_idx" ON "catalogos_schema"."conceptos_adeudo"("id_articulo_ley");

-- CreateIndex
CREATE INDEX "conceptos_adeudo_id_valor_uma_idx" ON "catalogos_schema"."conceptos_adeudo"("id_valor_uma");

-- CreateIndex
CREATE INDEX "conceptos_adeudo_periodo_vigencia_idx" ON "catalogos_schema"."conceptos_adeudo"("periodo_vigencia");

-- CreateIndex
CREATE INDEX "conceptos_adeudo_tipo_calculo_idx" ON "catalogos_schema"."conceptos_adeudo"("tipo_calculo");

-- CreateIndex
CREATE UNIQUE INDEX "conceptos_adeudo_codigo_periodo_vigencia_key" ON "catalogos_schema"."conceptos_adeudo"("codigo", "periodo_vigencia");

-- CreateIndex
CREATE UNIQUE INDEX "oficiales_numero_oficial_key" ON "catalogos_schema"."oficiales"("numero_oficial");

-- CreateIndex
CREATE INDEX "oficiales_numero_oficial_idx" ON "catalogos_schema"."oficiales"("numero_oficial");

-- CreateIndex
CREATE UNIQUE INDEX "patrullas_numero_patrulla_key" ON "catalogos_schema"."patrullas"("numero_patrulla");

-- CreateIndex
CREATE INDEX "patrullas_numero_patrulla_idx" ON "catalogos_schema"."patrullas"("numero_patrulla");

-- CreateIndex
CREATE UNIQUE INDEX "marcas_vehiculo_codigo_key" ON "catalogos_schema"."marcas_vehiculo"("codigo");

-- CreateIndex
CREATE INDEX "marcas_vehiculo_codigo_idx" ON "catalogos_schema"."marcas_vehiculo"("codigo");

-- CreateIndex
CREATE INDEX "marcas_vehiculo_nombre_idx" ON "catalogos_schema"."marcas_vehiculo"("nombre");

-- CreateIndex
CREATE INDEX "submarcas_vehiculo_id_marca_idx" ON "catalogos_schema"."submarcas_vehiculo"("id_marca");

-- CreateIndex
CREATE INDEX "submarcas_vehiculo_codigo_idx" ON "catalogos_schema"."submarcas_vehiculo"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "submarcas_vehiculo_id_marca_codigo_key" ON "catalogos_schema"."submarcas_vehiculo"("id_marca", "codigo");

-- CreateIndex
CREATE INDEX "modelos_vehiculo_id_submarca_idx" ON "catalogos_schema"."modelos_vehiculo"("id_submarca");

-- CreateIndex
CREATE INDEX "modelos_vehiculo_codigo_idx" ON "catalogos_schema"."modelos_vehiculo"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "modelos_vehiculo_id_submarca_codigo_key" ON "catalogos_schema"."modelos_vehiculo"("id_submarca", "codigo");

-- CreateIndex
CREATE UNIQUE INDEX "anios_vehiculo_anio_key" ON "catalogos_schema"."anios_vehiculo"("anio");

-- CreateIndex
CREATE INDEX "anios_vehiculo_anio_idx" ON "catalogos_schema"."anios_vehiculo"("anio");

-- CreateIndex
CREATE UNIQUE INDEX "colores_vehiculo_codigo_key" ON "catalogos_schema"."colores_vehiculo"("codigo");

-- CreateIndex
CREATE INDEX "colores_vehiculo_codigo_idx" ON "catalogos_schema"."colores_vehiculo"("codigo");

-- CreateIndex
CREATE INDEX "colores_vehiculo_nombre_idx" ON "catalogos_schema"."colores_vehiculo"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "tipos_vehiculo_codigo_key" ON "catalogos_schema"."tipos_vehiculo"("codigo");

-- CreateIndex
CREATE INDEX "tipos_vehiculo_codigo_idx" ON "catalogos_schema"."tipos_vehiculo"("codigo");

-- CreateIndex
CREATE INDEX "tipos_vehiculo_nombre_idx" ON "catalogos_schema"."tipos_vehiculo"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "usos_vehiculo_codigo_key" ON "catalogos_schema"."usos_vehiculo"("codigo");

-- CreateIndex
CREATE INDEX "usos_vehiculo_codigo_idx" ON "catalogos_schema"."usos_vehiculo"("codigo");

-- CreateIndex
CREATE INDEX "usos_vehiculo_nombre_idx" ON "catalogos_schema"."usos_vehiculo"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "entidades_federativas_codigo_key" ON "catalogos_schema"."entidades_federativas"("codigo");

-- CreateIndex
CREATE INDEX "entidades_federativas_codigo_idx" ON "catalogos_schema"."entidades_federativas"("codigo");

-- CreateIndex
CREATE INDEX "entidades_federativas_nombre_idx" ON "catalogos_schema"."entidades_federativas"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "estados_nombre_estado_key" ON "catalogos_schema"."estados"("nombre_estado");

-- CreateIndex
CREATE UNIQUE INDEX "estados_clave_estado_key" ON "catalogos_schema"."estados"("clave_estado");

-- CreateIndex
CREATE INDEX "estados_clave_estado_idx" ON "catalogos_schema"."estados"("clave_estado");

-- CreateIndex
CREATE INDEX "estados_nombre_estado_idx" ON "catalogos_schema"."estados"("nombre_estado");

-- CreateIndex
CREATE UNIQUE INDEX "objetos_retiro_codigo_key" ON "catalogos_schema"."objetos_retiro"("codigo");

-- CreateIndex
CREATE INDEX "objetos_retiro_codigo_idx" ON "catalogos_schema"."objetos_retiro"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "yardas_codigo_key" ON "catalogos_schema"."yardas"("codigo");

-- CreateIndex
CREATE INDEX "yardas_codigo_idx" ON "catalogos_schema"."yardas"("codigo");

-- CreateIndex
CREATE INDEX "yardas_activo_idx" ON "catalogos_schema"."yardas"("activo");

-- CreateIndex
CREATE UNIQUE INDEX "gruas_codigo_key" ON "catalogos_schema"."gruas"("codigo");

-- CreateIndex
CREATE INDEX "gruas_codigo_idx" ON "catalogos_schema"."gruas"("codigo");

-- CreateIndex
CREATE INDEX "gruas_placas_idx" ON "catalogos_schema"."gruas"("placas");

-- CreateIndex
CREATE INDEX "gruas_activo_idx" ON "catalogos_schema"."gruas"("activo");

-- CreateIndex
CREATE UNIQUE INDEX "canales_registro_codigo_key" ON "catalogos_schema"."canales_registro"("codigo");

-- CreateIndex
CREATE INDEX "canales_registro_codigo_idx" ON "catalogos_schema"."canales_registro"("codigo");

-- CreateIndex
CREATE INDEX "canales_registro_tipo_canal_idx" ON "catalogos_schema"."canales_registro"("tipo_canal");

-- CreateIndex
CREATE UNIQUE INDEX "categorias_evidencia_codigo_key" ON "catalogos_schema"."categorias_evidencia"("codigo");

-- CreateIndex
CREATE INDEX "categorias_evidencia_codigo_idx" ON "catalogos_schema"."categorias_evidencia"("codigo");

-- CreateIndex
CREATE INDEX "categorias_evidencia_activo_idx" ON "catalogos_schema"."categorias_evidencia"("activo");

-- CreateIndex
CREATE UNIQUE INDEX "terminales_codigo_key" ON "catalogos_schema"."terminales"("codigo");

-- CreateIndex
CREATE INDEX "terminales_codigo_idx" ON "catalogos_schema"."terminales"("codigo");

-- CreateIndex
CREATE INDEX "terminales_tipo_terminal_idx" ON "catalogos_schema"."terminales"("tipo_terminal");

-- CreateIndex
CREATE INDEX "terminales_numero_serie_idx" ON "catalogos_schema"."terminales"("numero_serie");

-- CreateIndex
CREATE INDEX "terminales_id_caja_idx" ON "catalogos_schema"."terminales"("id_caja");

-- CreateIndex
CREATE INDEX "terminales_id_usuario_asignado_idx" ON "catalogos_schema"."terminales"("id_usuario_asignado");

-- CreateIndex
CREATE INDEX "terminales_activa_idx" ON "catalogos_schema"."terminales"("activa");

-- CreateIndex
CREATE UNIQUE INDEX "contribuyentes_cuenta_m_x_key" ON "padrones_schema"."contribuyentes"("cuenta_m_x");

-- CreateIndex
CREATE INDEX "contribuyentes_cuenta_m_x_idx" ON "padrones_schema"."contribuyentes"("cuenta_m_x");

-- CreateIndex
CREATE INDEX "contribuyentes_rfc_idx" ON "padrones_schema"."contribuyentes"("rfc");

-- CreateIndex
CREATE INDEX "contribuyentes_curp_idx" ON "padrones_schema"."contribuyentes"("curp");

-- CreateIndex
CREATE INDEX "contribuyentes_nombre_apellido_paterno_apellido_materno_idx" ON "padrones_schema"."contribuyentes"("nombre", "apellido_paterno", "apellido_materno");

-- CreateIndex
CREATE INDEX "contribuyentes_razon_social_idx" ON "padrones_schema"."contribuyentes"("razon_social");

-- CreateIndex
CREATE INDEX "contribuyentes_rfc_curp_idx" ON "padrones_schema"."contribuyentes"("rfc", "curp");

-- CreateIndex
CREATE UNIQUE INDEX "datos_fiscales_contribuyentes_id_contribuyente_key" ON "padrones_schema"."datos_fiscales_contribuyentes"("id_contribuyente");

-- CreateIndex
CREATE INDEX "datos_fiscales_contribuyentes_id_contribuyente_idx" ON "padrones_schema"."datos_fiscales_contribuyentes"("id_contribuyente");

-- CreateIndex
CREATE INDEX "datos_fiscales_contribuyentes_regimen_fiscal_idx" ON "padrones_schema"."datos_fiscales_contribuyentes"("regimen_fiscal");

-- CreateIndex
CREATE INDEX "datos_fiscales_contribuyentes_estatus_s_a_t_idx" ON "padrones_schema"."datos_fiscales_contribuyentes"("estatus_s_a_t");

-- CreateIndex
CREATE INDEX "direcciones_contribuyentes_id_contribuyente_idx" ON "padrones_schema"."direcciones_contribuyentes"("id_contribuyente");

-- CreateIndex
CREATE INDEX "direcciones_contribuyentes_tipo_direccion_idx" ON "padrones_schema"."direcciones_contribuyentes"("tipo_direccion");

-- CreateIndex
CREATE INDEX "contactos_contribuyentes_id_contribuyente_idx" ON "padrones_schema"."contactos_contribuyentes"("id_contribuyente");

-- CreateIndex
CREATE INDEX "contactos_contribuyentes_tipo_contacto_valor_contacto_idx" ON "padrones_schema"."contactos_contribuyentes"("tipo_contacto", "valor_contacto");

-- CreateIndex
CREATE UNIQUE INDEX "vehiculos_oficiales_placa_vehiculo_key" ON "padrones_schema"."vehiculos_oficiales"("placa_vehiculo");

-- CreateIndex
CREATE INDEX "vehiculos_oficiales_placa_vehiculo_idx" ON "padrones_schema"."vehiculos_oficiales"("placa_vehiculo");

-- CreateIndex
CREATE INDEX "vehiculos_oficiales_vin_idx" ON "padrones_schema"."vehiculos_oficiales"("vin");

-- CreateIndex
CREATE INDEX "vehiculos_oficiales_numero_serie_idx" ON "padrones_schema"."vehiculos_oficiales"("numero_serie");

-- CreateIndex
CREATE INDEX "vehiculos_oficiales_numero_motor_idx" ON "padrones_schema"."vehiculos_oficiales"("numero_motor");

-- CreateIndex
CREATE INDEX "vehiculos_oficiales_id_contribuyente_idx" ON "padrones_schema"."vehiculos_oficiales"("id_contribuyente");

-- CreateIndex
CREATE INDEX "vehiculos_oficiales_id_marca_id_submarca_id_modelo_idx" ON "padrones_schema"."vehiculos_oficiales"("id_marca", "id_submarca", "id_modelo");

-- CreateIndex
CREATE INDEX "vehiculos_oficiales_placa_vehiculo_vin_idx" ON "padrones_schema"."vehiculos_oficiales"("placa_vehiculo", "vin");

-- CreateIndex
CREATE UNIQUE INDEX "adeudos_folio_key" ON "adeudos_schema"."adeudos"("folio");

-- CreateIndex
CREATE INDEX "adeudos_folio_idx" ON "adeudos_schema"."adeudos"("folio");

-- CreateIndex
CREATE INDEX "adeudos_id_tipo_adeudo_idx" ON "adeudos_schema"."adeudos"("id_tipo_adeudo");

-- CreateIndex
CREATE INDEX "adeudos_id_contribuyente_idx" ON "adeudos_schema"."adeudos"("id_contribuyente");

-- CreateIndex
CREATE INDEX "adeudos_fecha_generacion_idx" ON "adeudos_schema"."adeudos"("fecha_generacion");

-- CreateIndex
CREATE INDEX "adeudos_fecha_vencimiento_idx" ON "adeudos_schema"."adeudos"("fecha_vencimiento");

-- CreateIndex
CREATE INDEX "adeudos_id_estado_idx" ON "adeudos_schema"."adeudos"("id_estado");

-- CreateIndex
CREATE INDEX "adeudos_tipo_origen_id_origen_idx" ON "adeudos_schema"."adeudos"("tipo_origen", "id_origen");

-- CreateIndex
CREATE INDEX "adeudos_fecha_cancelacion_idx" ON "adeudos_schema"."adeudos"("fecha_cancelacion");

-- CreateIndex
CREATE INDEX "adeudos_id_contribuyente_id_estado_idx" ON "adeudos_schema"."adeudos"("id_contribuyente", "id_estado");

-- CreateIndex
CREATE INDEX "adeudos_id_tipo_adeudo_id_estado_idx" ON "adeudos_schema"."adeudos"("id_tipo_adeudo", "id_estado");

-- CreateIndex
CREATE INDEX "adeudos_fecha_generacion_id_estado_idx" ON "adeudos_schema"."adeudos"("fecha_generacion", "id_estado");

-- CreateIndex
CREATE INDEX "adeudo_conceptos_id_adeudo_idx" ON "adeudos_schema"."adeudo_conceptos"("id_adeudo");

-- CreateIndex
CREATE INDEX "adeudo_conceptos_id_concepto_idx" ON "adeudos_schema"."adeudo_conceptos"("id_concepto");

-- CreateIndex
CREATE INDEX "adeudo_conceptos_id_adeudo_id_concepto_idx" ON "adeudos_schema"."adeudo_conceptos"("id_adeudo", "id_concepto");

-- CreateIndex
CREATE UNIQUE INDEX "tipos_infraccion_codigo_key" ON "infracciones_schema"."tipos_infraccion"("codigo");

-- CreateIndex
CREATE INDEX "tipos_infraccion_codigo_idx" ON "infracciones_schema"."tipos_infraccion"("codigo");

-- CreateIndex
CREATE INDEX "direcciones_infracciones_latitud_longitud_idx" ON "infracciones_schema"."direcciones_infracciones"("latitud", "longitud");

-- CreateIndex
CREATE INDEX "direcciones_infracciones_colonia_idx" ON "infracciones_schema"."direcciones_infracciones"("colonia");

-- CreateIndex
CREATE INDEX "direcciones_infracciones_calle_idx" ON "infracciones_schema"."direcciones_infracciones"("calle");

-- CreateIndex
CREATE INDEX "infractores_no_registrados_nombre_completo_idx" ON "infracciones_schema"."infractores_no_registrados"("nombre_completo");

-- CreateIndex
CREATE INDEX "infractores_no_registrados_tipo_identificacion_numero_ident_idx" ON "infracciones_schema"."infractores_no_registrados"("tipo_identificacion", "numero_identificacion");

-- CreateIndex
CREATE INDEX "vehiculos_infraccion_placa_capturada_idx" ON "infracciones_schema"."vehiculos_infraccion"("placa_capturada");

-- CreateIndex
CREATE INDEX "vehiculos_infraccion_numero_permiso_idx" ON "infracciones_schema"."vehiculos_infraccion"("numero_permiso");

-- CreateIndex
CREATE INDEX "vehiculos_infraccion_numero_economico_idx" ON "infracciones_schema"."vehiculos_infraccion"("numero_economico");

-- CreateIndex
CREATE INDEX "vehiculos_infraccion_tipo_identificacion_idx" ON "infracciones_schema"."vehiculos_infraccion"("tipo_identificacion");

-- CreateIndex
CREATE INDEX "vehiculos_infraccion_vin_idx" ON "infracciones_schema"."vehiculos_infraccion"("vin");

-- CreateIndex
CREATE INDEX "vehiculos_infraccion_tipo_servicio_idx" ON "infracciones_schema"."vehiculos_infraccion"("tipo_servicio");

-- CreateIndex
CREATE INDEX "vehiculos_infraccion_id_estado_expedicion_idx" ON "infracciones_schema"."vehiculos_infraccion"("id_estado_expedicion");

-- CreateIndex
CREATE INDEX "vehiculos_infraccion_id_uso_vehiculo_normalizado_idx" ON "infracciones_schema"."vehiculos_infraccion"("id_uso_vehiculo_normalizado");

-- CreateIndex
CREATE UNIQUE INDEX "infracciones_folio_key" ON "infracciones_schema"."infracciones"("folio");

-- CreateIndex
CREATE INDEX "infracciones_folio_idx" ON "infracciones_schema"."infracciones"("folio");

-- CreateIndex
CREATE INDEX "infracciones_id_contribuyente_idx" ON "infracciones_schema"."infracciones"("id_contribuyente");

-- CreateIndex
CREATE INDEX "infracciones_id_infractor_no_registrado_idx" ON "infracciones_schema"."infracciones"("id_infractor_no_registrado");

-- CreateIndex
CREATE INDEX "infracciones_fecha_hora_idx" ON "infracciones_schema"."infracciones"("fecha_hora");

-- CreateIndex
CREATE INDEX "infracciones_id_vehiculo_oficial_idx" ON "infracciones_schema"."infracciones"("id_vehiculo_oficial");

-- CreateIndex
CREATE INDEX "infracciones_id_vehiculo_infraccion_idx" ON "infracciones_schema"."infracciones"("id_vehiculo_infraccion");

-- CreateIndex
CREATE INDEX "infracciones_id_estado_idx" ON "infracciones_schema"."infracciones"("id_estado");

-- CreateIndex
CREATE INDEX "infracciones_id_canal_registro_idx" ON "infracciones_schema"."infracciones"("id_canal_registro");

-- CreateIndex
CREATE INDEX "infracciones_id_terminal_idx" ON "infracciones_schema"."infracciones"("id_terminal");

-- CreateIndex
CREATE INDEX "infracciones_estado_sincronizacion_idx" ON "infracciones_schema"."infracciones"("estado_sincronizacion");

-- CreateIndex
CREATE INDEX "infracciones_fecha_sincronizacion_idx" ON "infracciones_schema"."infracciones"("fecha_sincronizacion");

-- CreateIndex
CREATE INDEX "infracciones_tiene_mal_comportamiento_idx" ON "infracciones_schema"."infracciones"("tiene_mal_comportamiento");

-- CreateIndex
CREATE INDEX "infracciones_fecha_cancelacion_idx" ON "infracciones_schema"."infracciones"("fecha_cancelacion");

-- CreateIndex
CREATE INDEX "infracciones_notificacion_enviada_idx" ON "infracciones_schema"."infracciones"("notificacion_enviada");

-- CreateIndex
CREATE INDEX "infracciones_fecha_limite_pronto_pago_idx" ON "infracciones_schema"."infracciones"("fecha_limite_pronto_pago");

-- CreateIndex
CREATE INDEX "infracciones_id_contribuyente_fecha_hora_idx" ON "infracciones_schema"."infracciones"("id_contribuyente", "fecha_hora");

-- CreateIndex
CREATE INDEX "infracciones_folio_fecha_hora_idx" ON "infracciones_schema"."infracciones"("folio", "fecha_hora");

-- CreateIndex
CREATE INDEX "infracciones_id_canal_registro_estado_sincronizacion_idx" ON "infracciones_schema"."infracciones"("id_canal_registro", "estado_sincronizacion");

-- CreateIndex
CREATE INDEX "infracciones_id_terminal_fecha_registro_idx" ON "infracciones_schema"."infracciones"("id_terminal", "fecha_registro");

-- CreateIndex
CREATE INDEX "infracciones_fecha_hora_id_estado_idx" ON "infracciones_schema"."infracciones"("fecha_hora", "id_estado");

-- CreateIndex
CREATE INDEX "infracciones_monto_infraccion_id_estado_idx" ON "infracciones_schema"."infracciones"("monto_infraccion", "id_estado");

-- CreateIndex
CREATE INDEX "evidencias_infraccion_id_infraccion_idx" ON "infracciones_schema"."evidencias_infraccion"("id_infraccion");

-- CreateIndex
CREATE INDEX "evidencias_infraccion_tipo_evidencia_idx" ON "infracciones_schema"."evidencias_infraccion"("tipo_evidencia");

-- CreateIndex
CREATE INDEX "evidencias_infraccion_id_categoria_evidencia_idx" ON "infracciones_schema"."evidencias_infraccion"("id_categoria_evidencia");

-- CreateIndex
CREATE INDEX "evidencias_infraccion_estado_revision_idx" ON "infracciones_schema"."evidencias_infraccion"("estado_revision");

-- CreateIndex
CREATE INDEX "evidencias_infraccion_fecha_captura_idx" ON "infracciones_schema"."evidencias_infraccion"("fecha_captura");

-- CreateIndex
CREATE INDEX "evidencias_infraccion_hash_archivo_idx" ON "infracciones_schema"."evidencias_infraccion"("hash_archivo");

-- CreateIndex
CREATE INDEX "evidencias_infraccion_id_infraccion_orden_visualizacion_idx" ON "infracciones_schema"."evidencias_infraccion"("id_infraccion", "orden_visualizacion");

-- CreateIndex
CREATE INDEX "evidencias_infraccion_id_infraccion_tipo_evidencia_idx" ON "infracciones_schema"."evidencias_infraccion"("id_infraccion", "tipo_evidencia");

-- CreateIndex
CREATE INDEX "evidencias_infraccion_id_infraccion_id_categoria_evidencia_idx" ON "infracciones_schema"."evidencias_infraccion"("id_infraccion", "id_categoria_evidencia");

-- CreateIndex
CREATE INDEX "evidencias_infraccion_estado_revision_fecha_registro_idx" ON "infracciones_schema"."evidencias_infraccion"("estado_revision", "fecha_registro");

-- CreateIndex
CREATE INDEX "infraccion_conceptos_id_infraccion_idx" ON "infracciones_schema"."infraccion_conceptos"("id_infraccion");

-- CreateIndex
CREATE INDEX "infraccion_conceptos_id_concepto_idx" ON "infracciones_schema"."infraccion_conceptos"("id_concepto");

-- CreateIndex
CREATE UNIQUE INDEX "retiros_folio_retiro_key" ON "infracciones_schema"."retiros"("folio_retiro");

-- CreateIndex
CREATE INDEX "retiros_id_infraccion_idx" ON "infracciones_schema"."retiros"("id_infraccion");

-- CreateIndex
CREATE INDEX "retiros_folio_retiro_idx" ON "infracciones_schema"."retiros"("folio_retiro");

-- CreateIndex
CREATE INDEX "retiros_fecha_retiro_idx" ON "infracciones_schema"."retiros"("fecha_retiro");

-- CreateIndex
CREATE INDEX "retiros_estado_retiro_idx" ON "infracciones_schema"."retiros"("estado_retiro");

-- CreateIndex
CREATE INDEX "retiros_id_yarda_idx" ON "infracciones_schema"."retiros"("id_yarda");

-- CreateIndex
CREATE INDEX "retiros_id_grua_idx" ON "infracciones_schema"."retiros"("id_grua");

-- CreateIndex
CREATE UNIQUE INDEX "metodos_pago_codigo_key" ON "pagos_schema"."metodos_pago"("codigo");

-- CreateIndex
CREATE INDEX "metodos_pago_codigo_idx" ON "pagos_schema"."metodos_pago"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "cajas_codigo_key" ON "pagos_schema"."cajas"("codigo");

-- CreateIndex
CREATE INDEX "cajas_codigo_idx" ON "pagos_schema"."cajas"("codigo");

-- CreateIndex
CREATE INDEX "cajas_tipo_ventanilla_idx" ON "pagos_schema"."cajas"("tipo_ventanilla");

-- CreateIndex
CREATE UNIQUE INDEX "pagos_folio_pago_key" ON "pagos_schema"."pagos"("folio_pago");

-- CreateIndex
CREATE INDEX "pagos_folio_pago_idx" ON "pagos_schema"."pagos"("folio_pago");

-- CreateIndex
CREATE INDEX "pagos_id_contribuyente_idx" ON "pagos_schema"."pagos"("id_contribuyente");

-- CreateIndex
CREATE INDEX "pagos_fecha_pago_idx" ON "pagos_schema"."pagos"("fecha_pago");

-- CreateIndex
CREATE INDEX "pagos_id_usuario_cajero_idx" ON "pagos_schema"."pagos"("id_usuario_cajero");

-- CreateIndex
CREATE INDEX "pagos_estado_pago_idx" ON "pagos_schema"."pagos"("estado_pago");

-- CreateIndex
CREATE INDEX "pagos_id_metodo_pago_idx" ON "pagos_schema"."pagos"("id_metodo_pago");

-- CreateIndex
CREATE INDEX "pagos_id_caja_idx" ON "pagos_schema"."pagos"("id_caja");

-- CreateIndex
CREATE INDEX "pagos_id_terminal_idx" ON "pagos_schema"."pagos"("id_terminal");

-- CreateIndex
CREATE INDEX "pagos_fecha_pago_estado_pago_idx" ON "pagos_schema"."pagos"("fecha_pago", "estado_pago");

-- CreateIndex
CREATE INDEX "pagos_id_terminal_fecha_pago_idx" ON "pagos_schema"."pagos"("id_terminal", "fecha_pago");

-- CreateIndex
CREATE UNIQUE INDEX "detalles_pago_id_adeudo_key" ON "pagos_schema"."detalles_pago"("id_adeudo");

-- CreateIndex
CREATE INDEX "detalles_pago_id_pago_idx" ON "pagos_schema"."detalles_pago"("id_pago");

-- CreateIndex
CREATE INDEX "detalles_pago_id_adeudo_idx" ON "pagos_schema"."detalles_pago"("id_adeudo");

-- CreateIndex
CREATE INDEX "detalles_pago_id_valor_uma_idx" ON "pagos_schema"."detalles_pago"("id_valor_uma");

-- CreateIndex
CREATE INDEX "detalles_pago_id_adeudo_id_pago_idx" ON "pagos_schema"."detalles_pago"("id_adeudo", "id_pago");

-- CreateIndex
CREATE UNIQUE INDEX "descuentos_codigo_key" ON "descuentos_schema"."descuentos"("codigo");

-- CreateIndex
CREATE INDEX "descuentos_codigo_idx" ON "descuentos_schema"."descuentos"("codigo");

-- CreateIndex
CREATE INDEX "descuentos_tipo_descuento_idx" ON "descuentos_schema"."descuentos"("tipo_descuento");

-- CreateIndex
CREATE INDEX "descuentos_fecha_inicio_vigencia_fecha_fin_vigencia_idx" ON "descuentos_schema"."descuentos"("fecha_inicio_vigencia", "fecha_fin_vigencia");

-- CreateIndex
CREATE INDEX "descuentos_aplicable_automaticamente_idx" ON "descuentos_schema"."descuentos"("aplicable_automaticamente");

-- CreateIndex
CREATE INDEX "tipo_adeudo_descuento_id_tipo_adeudo_idx" ON "descuentos_schema"."tipo_adeudo_descuento"("id_tipo_adeudo");

-- CreateIndex
CREATE INDEX "tipo_adeudo_descuento_id_descuento_idx" ON "descuentos_schema"."tipo_adeudo_descuento"("id_descuento");

-- CreateIndex
CREATE INDEX "tipo_adeudo_descuento_id_tipo_adeudo_activo_idx" ON "descuentos_schema"."tipo_adeudo_descuento"("id_tipo_adeudo", "activo");

-- CreateIndex
CREATE UNIQUE INDEX "tipo_adeudo_descuento_id_tipo_adeudo_id_descuento_key" ON "descuentos_schema"."tipo_adeudo_descuento"("id_tipo_adeudo", "id_descuento");

-- CreateIndex
CREATE INDEX "concepto_descuento_id_concepto_idx" ON "descuentos_schema"."concepto_descuento"("id_concepto");

-- CreateIndex
CREATE INDEX "concepto_descuento_id_descuento_idx" ON "descuentos_schema"."concepto_descuento"("id_descuento");

-- CreateIndex
CREATE INDEX "concepto_descuento_id_concepto_activo_idx" ON "descuentos_schema"."concepto_descuento"("id_concepto", "activo");

-- CreateIndex
CREATE UNIQUE INDEX "concepto_descuento_id_concepto_id_descuento_key" ON "descuentos_schema"."concepto_descuento"("id_concepto", "id_descuento");

-- CreateIndex
CREATE INDEX "descuentos_aplicados_id_adeudo_idx" ON "descuentos_schema"."descuentos_aplicados"("id_adeudo");

-- CreateIndex
CREATE INDEX "descuentos_aplicados_id_descuento_idx" ON "descuentos_schema"."descuentos_aplicados"("id_descuento");

-- CreateIndex
CREATE INDEX "descuentos_aplicados_id_pago_idx" ON "descuentos_schema"."descuentos_aplicados"("id_pago");

-- CreateIndex
CREATE INDEX "descuentos_aplicados_fecha_aplicacion_idx" ON "descuentos_schema"."descuentos_aplicados"("fecha_aplicacion");

-- CreateIndex
CREATE INDEX "configuracion_reincidencias_id_concepto_idx" ON "reincidencias_schema"."configuracion_reincidencias"("id_concepto");

-- CreateIndex
CREATE INDEX "configuracion_reincidencias_numero_reincidencia_idx" ON "reincidencias_schema"."configuracion_reincidencias"("numero_reincidencia");

-- CreateIndex
CREATE UNIQUE INDEX "configuracion_reincidencias_id_concepto_numero_reincidencia_key" ON "reincidencias_schema"."configuracion_reincidencias"("id_concepto", "numero_reincidencia");

-- CreateIndex
CREATE UNIQUE INDEX "receptores_correo_constraint" ON "facturacion_schema"."receptores_facturacion"("correo_electronico");

-- CreateIndex
CREATE INDEX "receptores_facturacion_rfc_idx" ON "facturacion_schema"."receptores_facturacion"("rfc");

-- CreateIndex
CREATE INDEX "receptores_facturacion_id_contribuyente_idx" ON "facturacion_schema"."receptores_facturacion"("id_contribuyente");

-- CreateIndex
CREATE UNIQUE INDEX "facturas_uuid_constraint" ON "facturacion_schema"."facturas"("uuid");

-- CreateIndex
CREATE INDEX "facturas_rfc_receptor_idx" ON "facturacion_schema"."facturas"("rfc_receptor");

-- CreateIndex
CREATE INDEX "facturas_id_receptor_facturacion_idx" ON "facturacion_schema"."facturas"("id_receptor_facturacion");

-- CreateIndex
CREATE INDEX "facturas_fecha_emision_idx" ON "facturacion_schema"."facturas"("fecha_emision");

-- CreateIndex
CREATE INDEX "facturas_estado_idx" ON "facturacion_schema"."facturas"("estado");

-- CreateIndex
CREATE UNIQUE INDEX "facturas_serie_folio_key" ON "facturacion_schema"."facturas"("serie", "folio");

-- CreateIndex
CREATE INDEX "conceptos_factura_id_factura_idx" ON "facturacion_schema"."conceptos_factura"("id_factura");

-- CreateIndex
CREATE INDEX "facturas_adeudos_id_factura_idx" ON "facturacion_schema"."facturas_adeudos"("id_factura");

-- CreateIndex
CREATE INDEX "facturas_adeudos_origen_adeudo_id_adeudo_idx" ON "facturacion_schema"."facturas_adeudos"("origen_adeudo", "id_adeudo");

-- CreateIndex
CREATE INDEX "assistant_page_embeddings_page_path_idx" ON "public"."assistant_page_embeddings"("page_path");

-- CreateIndex
CREATE INDEX "assistant_page_embeddings_content_hash_idx" ON "public"."assistant_page_embeddings"("content_hash");

-- CreateIndex
CREATE INDEX "assistant_user_activities_id_usuario_idx" ON "public"."assistant_user_activities"("id_usuario");

-- CreateIndex
CREATE INDEX "assistant_user_activities_activity_type_idx" ON "public"."assistant_user_activities"("activity_type");

-- CreateIndex
CREATE INDEX "assistant_user_activities_timestamp_idx" ON "public"."assistant_user_activities"("timestamp");

-- CreateIndex
CREATE INDEX "assistant_alert_rules_rule_type_idx" ON "public"."assistant_alert_rules"("rule_type");

-- CreateIndex
CREATE INDEX "assistant_alert_rules_active_idx" ON "public"."assistant_alert_rules"("active");

-- CreateIndex
CREATE INDEX "assistant_alerts_id_usuario_idx" ON "public"."assistant_alerts"("id_usuario");

-- CreateIndex
CREATE INDEX "assistant_alerts_alert_type_idx" ON "public"."assistant_alerts"("alert_type");

-- CreateIndex
CREATE INDEX "assistant_alerts_status_idx" ON "public"."assistant_alerts"("status");

-- CreateIndex
CREATE INDEX "assistant_alerts_created_at_idx" ON "public"."assistant_alerts"("created_at");

-- CreateIndex
CREATE INDEX "assistant_insights_insight_type_idx" ON "public"."assistant_insights"("insight_type");

-- CreateIndex
CREATE INDEX "assistant_insights_valid_from_idx" ON "public"."assistant_insights"("valid_from");

-- CreateIndex
CREATE INDEX "assistant_insights_valid_until_idx" ON "public"."assistant_insights"("valid_until");

-- AddForeignKey
ALTER TABLE "global_sistema"."empresa_subscripciones" ADD CONSTRAINT "empresa_subscripciones_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "global_sistema"."empresas"("id_empresa") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "global_sistema"."empresa_subscripciones" ADD CONSTRAINT "empresa_subscripciones_id_plan_fkey" FOREIGN KEY ("id_plan") REFERENCES "global_sistema"."planes"("id_plan") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "global_sistema"."modulo_acciones" ADD CONSTRAINT "modulo_acciones_id_modulo_fkey" FOREIGN KEY ("id_modulo") REFERENCES "global_sistema"."modulos"("id_modulo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "global_sistema"."plan_modulos" ADD CONSTRAINT "plan_modulos_id_modulo_fkey" FOREIGN KEY ("id_modulo") REFERENCES "global_sistema"."modulos"("id_modulo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "global_sistema"."plan_modulos" ADD CONSTRAINT "plan_modulos_id_plan_fkey" FOREIGN KEY ("id_plan") REFERENCES "global_sistema"."planes"("id_plan") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."log_actividades" ADD CONSTRAINT "log_actividades_id_modulo_accion_fkey" FOREIGN KEY ("id_modulo_accion") REFERENCES "global_sistema"."modulo_acciones"("id_modulo_accion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."log_actividades" ADD CONSTRAINT "log_actividades_id_rol_utilizado_fkey" FOREIGN KEY ("id_rol_utilizado") REFERENCES "tepic_municipal"."roles"("id_rol") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."log_actividades" ADD CONSTRAINT "log_actividades_id_sesion_fkey" FOREIGN KEY ("id_sesion") REFERENCES "tepic_municipal"."sesiones"("id_sesion") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."log_actividades" ADD CONSTRAINT "log_actividades_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "tepic_municipal"."usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."permisos" ADD CONSTRAINT "permisos_id_modulo_accion_fkey" FOREIGN KEY ("id_modulo_accion") REFERENCES "global_sistema"."modulo_acciones"("id_modulo_accion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."permisos" ADD CONSTRAINT "permisos_id_rol_fkey" FOREIGN KEY ("id_rol") REFERENCES "tepic_municipal"."roles"("id_rol") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."sesiones" ADD CONSTRAINT "sesiones_id_rol_activo_fkey" FOREIGN KEY ("id_rol_activo") REFERENCES "tepic_municipal"."roles"("id_rol") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."sesiones" ADD CONSTRAINT "sesiones_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "tepic_municipal"."usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."usuario_roles" ADD CONSTRAINT "usuario_roles_id_horario_especifico_fkey" FOREIGN KEY ("id_horario_especifico") REFERENCES "global_sistema"."horarios"("id_horario") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."usuario_roles" ADD CONSTRAINT "usuario_roles_id_rol_fkey" FOREIGN KEY ("id_rol") REFERENCES "tepic_municipal"."roles"("id_rol") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."usuario_roles" ADD CONSTRAINT "usuario_roles_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "tepic_municipal"."usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."usuarios" ADD CONSTRAINT "usuarios_id_horario_base_fkey" FOREIGN KEY ("id_horario_base") REFERENCES "global_sistema"."horarios"("id_horario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tepic_municipal"."usuarios" ADD CONSTRAINT "usuarios_id_rol_por_defecto_fkey" FOREIGN KEY ("id_rol_por_defecto") REFERENCES "tepic_municipal"."roles"("id_rol") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalogos_schema"."articulos_ley_ingresos" ADD CONSTRAINT "articulos_ley_ingresos_id_ley_ingresos_fkey" FOREIGN KEY ("id_ley_ingresos") REFERENCES "catalogos_schema"."ley_ingresos"("id_ley_ingresos") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalogos_schema"."conceptos_adeudo" ADD CONSTRAINT "conceptos_adeudo_id_articulo_ley_fkey" FOREIGN KEY ("id_articulo_ley") REFERENCES "catalogos_schema"."articulos_ley_ingresos"("id_articulo_ley") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalogos_schema"."conceptos_adeudo" ADD CONSTRAINT "conceptos_adeudo_id_fundamento_legal_fkey" FOREIGN KEY ("id_fundamento_legal") REFERENCES "catalogos_schema"."fundamentos_legales"("id_fundamento") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalogos_schema"."conceptos_adeudo" ADD CONSTRAINT "conceptos_adeudo_id_ley_ingresos_fkey" FOREIGN KEY ("id_ley_ingresos") REFERENCES "catalogos_schema"."ley_ingresos"("id_ley_ingresos") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalogos_schema"."conceptos_adeudo" ADD CONSTRAINT "conceptos_adeudo_id_tipo_adeudo_fkey" FOREIGN KEY ("id_tipo_adeudo") REFERENCES "catalogos_schema"."tipos_adeudo"("id_tipo_adeudo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalogos_schema"."conceptos_adeudo" ADD CONSTRAINT "conceptos_adeudo_id_valor_uma_fkey" FOREIGN KEY ("id_valor_uma") REFERENCES "catalogos_schema"."valores_uma"("id_valor_uma") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalogos_schema"."submarcas_vehiculo" ADD CONSTRAINT "submarcas_vehiculo_id_marca_fkey" FOREIGN KEY ("id_marca") REFERENCES "catalogos_schema"."marcas_vehiculo"("id_marca") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalogos_schema"."modelos_vehiculo" ADD CONSTRAINT "modelos_vehiculo_id_submarca_fkey" FOREIGN KEY ("id_submarca") REFERENCES "catalogos_schema"."submarcas_vehiculo"("id_submarca") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."datos_fiscales_contribuyentes" ADD CONSTRAINT "datos_fiscales_contribuyentes_id_contribuyente_fkey" FOREIGN KEY ("id_contribuyente") REFERENCES "padrones_schema"."contribuyentes"("id_contribuyente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."direcciones_contribuyentes" ADD CONSTRAINT "direcciones_contribuyentes_id_contribuyente_fkey" FOREIGN KEY ("id_contribuyente") REFERENCES "padrones_schema"."contribuyentes"("id_contribuyente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."contactos_contribuyentes" ADD CONSTRAINT "contactos_contribuyentes_id_contribuyente_fkey" FOREIGN KEY ("id_contribuyente") REFERENCES "padrones_schema"."contribuyentes"("id_contribuyente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."vehiculos_oficiales" ADD CONSTRAINT "vehiculos_oficiales_id_anio_fkey" FOREIGN KEY ("id_anio") REFERENCES "catalogos_schema"."anios_vehiculo"("id_anio") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."vehiculos_oficiales" ADD CONSTRAINT "vehiculos_oficiales_id_color_fkey" FOREIGN KEY ("id_color") REFERENCES "catalogos_schema"."colores_vehiculo"("id_color") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."vehiculos_oficiales" ADD CONSTRAINT "vehiculos_oficiales_id_contribuyente_fkey" FOREIGN KEY ("id_contribuyente") REFERENCES "padrones_schema"."contribuyentes"("id_contribuyente") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."vehiculos_oficiales" ADD CONSTRAINT "vehiculos_oficiales_id_entidad_expedicion_fkey" FOREIGN KEY ("id_entidad_expedicion") REFERENCES "catalogos_schema"."entidades_federativas"("id_entidad") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."vehiculos_oficiales" ADD CONSTRAINT "vehiculos_oficiales_id_marca_fkey" FOREIGN KEY ("id_marca") REFERENCES "catalogos_schema"."marcas_vehiculo"("id_marca") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."vehiculos_oficiales" ADD CONSTRAINT "vehiculos_oficiales_id_modelo_fkey" FOREIGN KEY ("id_modelo") REFERENCES "catalogos_schema"."modelos_vehiculo"("id_modelo") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."vehiculos_oficiales" ADD CONSTRAINT "vehiculos_oficiales_id_submarca_fkey" FOREIGN KEY ("id_submarca") REFERENCES "catalogos_schema"."submarcas_vehiculo"("id_submarca") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."vehiculos_oficiales" ADD CONSTRAINT "vehiculos_oficiales_id_tipo_vehiculo_fkey" FOREIGN KEY ("id_tipo_vehiculo") REFERENCES "catalogos_schema"."tipos_vehiculo"("id_tipo_vehiculo") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "padrones_schema"."vehiculos_oficiales" ADD CONSTRAINT "vehiculos_oficiales_id_uso_vehiculo_fkey" FOREIGN KEY ("id_uso_vehiculo") REFERENCES "catalogos_schema"."usos_vehiculo"("id_uso_vehiculo") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "adeudos_schema"."adeudos" ADD CONSTRAINT "adeudos_id_contribuyente_fkey" FOREIGN KEY ("id_contribuyente") REFERENCES "padrones_schema"."contribuyentes"("id_contribuyente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "adeudos_schema"."adeudos" ADD CONSTRAINT "adeudos_id_estado_fkey" FOREIGN KEY ("id_estado") REFERENCES "catalogos_schema"."estados_adeudo"("id_estado") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "adeudos_schema"."adeudos" ADD CONSTRAINT "adeudos_id_tipo_adeudo_fkey" FOREIGN KEY ("id_tipo_adeudo") REFERENCES "catalogos_schema"."tipos_adeudo"("id_tipo_adeudo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "adeudos_schema"."adeudo_conceptos" ADD CONSTRAINT "adeudo_conceptos_id_adeudo_fkey" FOREIGN KEY ("id_adeudo") REFERENCES "adeudos_schema"."adeudos"("id_adeudo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "adeudos_schema"."adeudo_conceptos" ADD CONSTRAINT "adeudo_conceptos_id_concepto_fkey" FOREIGN KEY ("id_concepto") REFERENCES "catalogos_schema"."conceptos_adeudo"("id_concepto") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."vehiculos_infraccion" ADD CONSTRAINT "vehiculos_infraccion_id_anio_normalizado_fkey" FOREIGN KEY ("id_anio_normalizado") REFERENCES "catalogos_schema"."anios_vehiculo"("id_anio") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."vehiculos_infraccion" ADD CONSTRAINT "vehiculos_infraccion_id_color_normalizado_fkey" FOREIGN KEY ("id_color_normalizado") REFERENCES "catalogos_schema"."colores_vehiculo"("id_color") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."vehiculos_infraccion" ADD CONSTRAINT "vehiculos_infraccion_id_marca_normalizada_fkey" FOREIGN KEY ("id_marca_normalizada") REFERENCES "catalogos_schema"."marcas_vehiculo"("id_marca") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."vehiculos_infraccion" ADD CONSTRAINT "vehiculos_infraccion_id_modelo_normalizado_fkey" FOREIGN KEY ("id_modelo_normalizado") REFERENCES "catalogos_schema"."modelos_vehiculo"("id_modelo") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."vehiculos_infraccion" ADD CONSTRAINT "vehiculos_infraccion_id_submarca_normalizada_fkey" FOREIGN KEY ("id_submarca_normalizada") REFERENCES "catalogos_schema"."submarcas_vehiculo"("id_submarca") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."vehiculos_infraccion" ADD CONSTRAINT "vehiculos_infraccion_id_tipo_vehiculo_normalizado_fkey" FOREIGN KEY ("id_tipo_vehiculo_normalizado") REFERENCES "catalogos_schema"."tipos_vehiculo"("id_tipo_vehiculo") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."vehiculos_infraccion" ADD CONSTRAINT "vehiculos_infraccion_id_uso_vehiculo_normalizado_fkey" FOREIGN KEY ("id_uso_vehiculo_normalizado") REFERENCES "catalogos_schema"."usos_vehiculo"("id_uso_vehiculo") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."vehiculos_infraccion" ADD CONSTRAINT "vehiculos_infraccion_id_estado_expedicion_fkey" FOREIGN KEY ("id_estado_expedicion") REFERENCES "catalogos_schema"."estados"("id_estado") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infracciones" ADD CONSTRAINT "infracciones_id_canal_registro_fkey" FOREIGN KEY ("id_canal_registro") REFERENCES "catalogos_schema"."canales_registro"("id_canal_registro") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infracciones" ADD CONSTRAINT "infracciones_id_contribuyente_fkey" FOREIGN KEY ("id_contribuyente") REFERENCES "padrones_schema"."contribuyentes"("id_contribuyente") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infracciones" ADD CONSTRAINT "infracciones_id_direccion_infraccion_fkey" FOREIGN KEY ("id_direccion_infraccion") REFERENCES "infracciones_schema"."direcciones_infracciones"("id_direccion_infraccion") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infracciones" ADD CONSTRAINT "infracciones_id_estado_fkey" FOREIGN KEY ("id_estado") REFERENCES "catalogos_schema"."estados_adeudo"("id_estado") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infracciones" ADD CONSTRAINT "infracciones_id_infractor_no_registrado_fkey" FOREIGN KEY ("id_infractor_no_registrado") REFERENCES "infracciones_schema"."infractores_no_registrados"("id_infractor_no_registrado") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infracciones" ADD CONSTRAINT "infracciones_id_oficial_fkey" FOREIGN KEY ("id_oficial") REFERENCES "catalogos_schema"."oficiales"("id_oficial") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infracciones" ADD CONSTRAINT "infracciones_id_patrulla_fkey" FOREIGN KEY ("id_patrulla") REFERENCES "catalogos_schema"."patrullas"("id_patrulla") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infracciones" ADD CONSTRAINT "infracciones_id_terminal_fkey" FOREIGN KEY ("id_terminal") REFERENCES "catalogos_schema"."terminales"("id_terminal") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infracciones" ADD CONSTRAINT "infracciones_id_tipo_infraccion_fkey" FOREIGN KEY ("id_tipo_infraccion") REFERENCES "infracciones_schema"."tipos_infraccion"("id_tipo_infraccion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infracciones" ADD CONSTRAINT "infracciones_id_vehiculo_infraccion_fkey" FOREIGN KEY ("id_vehiculo_infraccion") REFERENCES "infracciones_schema"."vehiculos_infraccion"("id_vehiculo_infraccion") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infracciones" ADD CONSTRAINT "infracciones_id_vehiculo_oficial_fkey" FOREIGN KEY ("id_vehiculo_oficial") REFERENCES "padrones_schema"."vehiculos_oficiales"("id_vehiculo_oficial") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."evidencias_infraccion" ADD CONSTRAINT "evidencias_infraccion_id_categoria_evidencia_fkey" FOREIGN KEY ("id_categoria_evidencia") REFERENCES "catalogos_schema"."categorias_evidencia"("id_categoria_evidencia") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."evidencias_infraccion" ADD CONSTRAINT "evidencias_infraccion_id_evidencia_original_fkey" FOREIGN KEY ("id_evidencia_original") REFERENCES "infracciones_schema"."evidencias_infraccion"("id_evidencia") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."evidencias_infraccion" ADD CONSTRAINT "evidencias_infraccion_id_infraccion_fkey" FOREIGN KEY ("id_infraccion") REFERENCES "infracciones_schema"."infracciones"("id_infraccion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infraccion_conceptos" ADD CONSTRAINT "infraccion_conceptos_id_concepto_fkey" FOREIGN KEY ("id_concepto") REFERENCES "catalogos_schema"."conceptos_adeudo"("id_concepto") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infraccion_conceptos" ADD CONSTRAINT "infraccion_conceptos_id_infraccion_fkey" FOREIGN KEY ("id_infraccion") REFERENCES "infracciones_schema"."infracciones"("id_infraccion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."retiros" ADD CONSTRAINT "retiros_id_fundamento_legal_fkey" FOREIGN KEY ("id_fundamento_legal") REFERENCES "catalogos_schema"."fundamentos_legales"("id_fundamento") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."retiros" ADD CONSTRAINT "retiros_id_grua_fkey" FOREIGN KEY ("id_grua") REFERENCES "catalogos_schema"."gruas"("id_grua") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."retiros" ADD CONSTRAINT "retiros_id_infraccion_fkey" FOREIGN KEY ("id_infraccion") REFERENCES "infracciones_schema"."infracciones"("id_infraccion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."retiros" ADD CONSTRAINT "retiros_id_objeto_retiro_fkey" FOREIGN KEY ("id_objeto_retiro") REFERENCES "catalogos_schema"."objetos_retiro"("id_objeto_retiro") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."retiros" ADD CONSTRAINT "retiros_id_oficial_retiro_fkey" FOREIGN KEY ("id_oficial_retiro") REFERENCES "catalogos_schema"."oficiales"("id_oficial") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."retiros" ADD CONSTRAINT "retiros_id_yarda_fkey" FOREIGN KEY ("id_yarda") REFERENCES "catalogos_schema"."yardas"("id_yarda") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos_schema"."pagos" ADD CONSTRAINT "pagos_id_caja_fkey" FOREIGN KEY ("id_caja") REFERENCES "pagos_schema"."cajas"("id_caja") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos_schema"."pagos" ADD CONSTRAINT "pagos_id_contribuyente_fkey" FOREIGN KEY ("id_contribuyente") REFERENCES "padrones_schema"."contribuyentes"("id_contribuyente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos_schema"."pagos" ADD CONSTRAINT "pagos_id_metodo_pago_fkey" FOREIGN KEY ("id_metodo_pago") REFERENCES "pagos_schema"."metodos_pago"("id_metodo_pago") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos_schema"."pagos" ADD CONSTRAINT "pagos_id_terminal_fkey" FOREIGN KEY ("id_terminal") REFERENCES "catalogos_schema"."terminales"("id_terminal") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos_schema"."pagos" ADD CONSTRAINT "pagos_id_tipo_adeudo_fkey" FOREIGN KEY ("id_tipo_adeudo") REFERENCES "catalogos_schema"."tipos_adeudo"("id_tipo_adeudo") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos_schema"."detalles_pago" ADD CONSTRAINT "detalles_pago_id_adeudo_fkey" FOREIGN KEY ("id_adeudo") REFERENCES "adeudos_schema"."adeudos"("id_adeudo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos_schema"."detalles_pago" ADD CONSTRAINT "detalles_pago_id_pago_fkey" FOREIGN KEY ("id_pago") REFERENCES "pagos_schema"."pagos"("id_pago") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos_schema"."detalles_pago" ADD CONSTRAINT "detalles_pago_id_valor_uma_fkey" FOREIGN KEY ("id_valor_uma") REFERENCES "catalogos_schema"."valores_uma"("id_valor_uma") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "descuentos_schema"."tipo_adeudo_descuento" ADD CONSTRAINT "tipo_adeudo_descuento_id_descuento_fkey" FOREIGN KEY ("id_descuento") REFERENCES "descuentos_schema"."descuentos"("id_descuento") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "descuentos_schema"."tipo_adeudo_descuento" ADD CONSTRAINT "tipo_adeudo_descuento_id_tipo_adeudo_fkey" FOREIGN KEY ("id_tipo_adeudo") REFERENCES "catalogos_schema"."tipos_adeudo"("id_tipo_adeudo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "descuentos_schema"."concepto_descuento" ADD CONSTRAINT "concepto_descuento_id_concepto_fkey" FOREIGN KEY ("id_concepto") REFERENCES "catalogos_schema"."conceptos_adeudo"("id_concepto") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "descuentos_schema"."concepto_descuento" ADD CONSTRAINT "concepto_descuento_id_descuento_fkey" FOREIGN KEY ("id_descuento") REFERENCES "descuentos_schema"."descuentos"("id_descuento") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "descuentos_schema"."descuentos_aplicados" ADD CONSTRAINT "descuentos_aplicados_id_adeudo_fkey" FOREIGN KEY ("id_adeudo") REFERENCES "adeudos_schema"."adeudos"("id_adeudo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "descuentos_schema"."descuentos_aplicados" ADD CONSTRAINT "descuentos_aplicados_id_descuento_fkey" FOREIGN KEY ("id_descuento") REFERENCES "descuentos_schema"."descuentos"("id_descuento") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "descuentos_schema"."descuentos_aplicados" ADD CONSTRAINT "descuentos_aplicados_id_pago_fkey" FOREIGN KEY ("id_pago") REFERENCES "pagos_schema"."pagos"("id_pago") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reincidencias_schema"."configuracion_reincidencias" ADD CONSTRAINT "configuracion_reincidencias_id_concepto_fkey" FOREIGN KEY ("id_concepto") REFERENCES "catalogos_schema"."conceptos_adeudo"("id_concepto") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturacion_schema"."receptores_facturacion" ADD CONSTRAINT "receptores_facturacion_id_contribuyente_fkey" FOREIGN KEY ("id_contribuyente") REFERENCES "padrones_schema"."contribuyentes"("id_contribuyente") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturacion_schema"."facturas" ADD CONSTRAINT "facturas_id_receptor_facturacion_fkey" FOREIGN KEY ("id_receptor_facturacion") REFERENCES "facturacion_schema"."receptores_facturacion"("id_receptor") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturacion_schema"."conceptos_factura" ADD CONSTRAINT "conceptos_factura_id_factura_fkey" FOREIGN KEY ("id_factura") REFERENCES "facturacion_schema"."facturas"("id_factura") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturacion_schema"."facturas_adeudos" ADD CONSTRAINT "facturas_adeudos_id_factura_fkey" FOREIGN KEY ("id_factura") REFERENCES "facturacion_schema"."facturas"("id_factura") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."assistant_user_activities" ADD CONSTRAINT "assistant_user_activities_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "tepic_municipal"."usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."assistant_alerts" ADD CONSTRAINT "assistant_alerts_id_rule_fkey" FOREIGN KEY ("id_rule") REFERENCES "public"."assistant_alert_rules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."assistant_alerts" ADD CONSTRAINT "assistant_alerts_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "tepic_municipal"."usuarios"("id_usuario") ON DELETE SET NULL ON UPDATE CASCADE;
