-- =====================================================
-- SCRIPT DE REVERSIÓN: IDENTITY -> SERIAL
-- =====================================================
-- Este script revierte el cambio de IDENTITY a SERIAL
-- en caso de que necesites deshacer la migración
-- =====================================================

-- =====================================================
-- SCHEMA: global_sistema
-- =====================================================

ALTER TABLE "global_sistema"."empresa_subscripciones" 
  ALTER COLUMN "id_subscripcion" DROP IDENTITY,
  ALTER COLUMN "id_subscripcion" SET DEFAULT nextval('"global_sistema"."empresa_subscripciones_id_subscripcion_seq"');

ALTER TABLE "global_sistema"."empresas" 
  ALTER COLUMN "id_empresa" DROP IDENTITY,
  ALTER COLUMN "id_empresa" SET DEFAULT nextval('"global_sistema"."empresas_id_empresa_seq"');

ALTER TABLE "global_sistema"."horarios" 
  ALTER COLUMN "id_horario" DROP IDENTITY,
  ALTER COLUMN "id_horario" SET DEFAULT nextval('"global_sistema"."horarios_id_horario_seq"');

ALTER TABLE "global_sistema"."modulo_acciones" 
  ALTER COLUMN "id_modulo_accion" DROP IDENTITY,
  ALTER COLUMN "id_modulo_accion" SET DEFAULT nextval('"global_sistema"."modulo_acciones_id_modulo_accion_seq"');

ALTER TABLE "global_sistema"."modulos" 
  ALTER COLUMN "id_modulo" DROP IDENTITY,
  ALTER COLUMN "id_modulo" SET DEFAULT nextval('"global_sistema"."modulos_id_modulo_seq"');

ALTER TABLE "global_sistema"."plan_modulos" 
  ALTER COLUMN "id_plan_modulo" DROP IDENTITY,
  ALTER COLUMN "id_plan_modulo" SET DEFAULT nextval('"global_sistema"."plan_modulos_id_plan_modulo_seq"');

ALTER TABLE "global_sistema"."planes" 
  ALTER COLUMN "id_plan" DROP IDENTITY,
  ALTER COLUMN "id_plan" SET DEFAULT nextval('"global_sistema"."planes_id_plan_seq"');

-- =====================================================
-- SCHEMA: tepic_municipal
-- =====================================================

ALTER TABLE "tepic_municipal"."activity_config" 
  ALTER COLUMN "id" DROP IDENTITY,
  ALTER COLUMN "id" SET DEFAULT nextval('"tepic_municipal"."activity_config_id_seq"');

ALTER TABLE "tepic_municipal"."log_actividades" 
  ALTER COLUMN "id_actividad" DROP IDENTITY,
  ALTER COLUMN "id_actividad" SET DEFAULT nextval('"tepic_municipal"."log_actividades_id_actividad_seq"');

ALTER TABLE "tepic_municipal"."permisos" 
  ALTER COLUMN "id_permiso" DROP IDENTITY,
  ALTER COLUMN "id_permiso" SET DEFAULT nextval('"tepic_municipal"."permisos_id_permiso_seq"');

ALTER TABLE "tepic_municipal"."roles" 
  ALTER COLUMN "id_rol" DROP IDENTITY,
  ALTER COLUMN "id_rol" SET DEFAULT nextval('"tepic_municipal"."roles_id_rol_seq"');

ALTER TABLE "tepic_municipal"."sesiones" 
  ALTER COLUMN "id_sesion" DROP IDENTITY,
  ALTER COLUMN "id_sesion" SET DEFAULT nextval('"tepic_municipal"."sesiones_id_sesion_seq"');

ALTER TABLE "tepic_municipal"."usuario_roles" 
  ALTER COLUMN "id_usuario_rol" DROP IDENTITY,
  ALTER COLUMN "id_usuario_rol" SET DEFAULT nextval('"tepic_municipal"."usuario_roles_id_usuario_rol_seq"');

ALTER TABLE "tepic_municipal"."usuarios" 
  ALTER COLUMN "id_usuario" DROP IDENTITY,
  ALTER COLUMN "id_usuario" SET DEFAULT nextval('"tepic_municipal"."usuarios_id_usuario_seq"');

-- =====================================================
-- SCHEMA: catalogos_schema
-- =====================================================

ALTER TABLE "catalogos_schema"."ley_ingresos" 
  ALTER COLUMN "id_ley_ingresos" DROP IDENTITY,
  ALTER COLUMN "id_ley_ingresos" SET DEFAULT nextval('"catalogos_schema"."ley_ingresos_id_ley_ingresos_seq"');

ALTER TABLE "catalogos_schema"."articulos_ley_ingresos" 
  ALTER COLUMN "id_articulo_ley" DROP IDENTITY,
  ALTER COLUMN "id_articulo_ley" SET DEFAULT nextval('"catalogos_schema"."articulos_ley_ingresos_id_articulo_ley_seq"');

ALTER TABLE "catalogos_schema"."valores_uma" 
  ALTER COLUMN "id_valor_uma" DROP IDENTITY,
  ALTER COLUMN "id_valor_uma" SET DEFAULT nextval('"catalogos_schema"."valores_uma_id_valor_uma_seq"');

ALTER TABLE "catalogos_schema"."tipos_adeudo" 
  ALTER COLUMN "id_tipo_adeudo" DROP IDENTITY,
  ALTER COLUMN "id_tipo_adeudo" SET DEFAULT nextval('"catalogos_schema"."tipos_adeudo_id_tipo_adeudo_seq"');

ALTER TABLE "catalogos_schema"."estados_adeudo" 
  ALTER COLUMN "id_estado" DROP IDENTITY,
  ALTER COLUMN "id_estado" SET DEFAULT nextval('"catalogos_schema"."estados_adeudo_id_estado_seq"');

ALTER TABLE "catalogos_schema"."fundamentos_legales" 
  ALTER COLUMN "id_fundamento" DROP IDENTITY,
  ALTER COLUMN "id_fundamento" SET DEFAULT nextval('"catalogos_schema"."fundamentos_legales_id_fundamento_seq"');

ALTER TABLE "catalogos_schema"."conceptos_adeudo" 
  ALTER COLUMN "id_concepto" DROP IDENTITY,
  ALTER COLUMN "id_concepto" SET DEFAULT nextval('"catalogos_schema"."conceptos_adeudo_id_concepto_seq"');

ALTER TABLE "catalogos_schema"."oficiales" 
  ALTER COLUMN "id_oficial" DROP IDENTITY,
  ALTER COLUMN "id_oficial" SET DEFAULT nextval('"catalogos_schema"."oficiales_id_oficial_seq"');

ALTER TABLE "catalogos_schema"."patrullas" 
  ALTER COLUMN "id_patrulla" DROP IDENTITY,
  ALTER COLUMN "id_patrulla" SET DEFAULT nextval('"catalogos_schema"."patrullas_id_patrulla_seq"');

ALTER TABLE "catalogos_schema"."marcas_vehiculo" 
  ALTER COLUMN "id_marca" DROP IDENTITY,
  ALTER COLUMN "id_marca" SET DEFAULT nextval('"catalogos_schema"."marcas_vehiculo_id_marca_seq"');

ALTER TABLE "catalogos_schema"."submarcas_vehiculo" 
  ALTER COLUMN "id_submarca" DROP IDENTITY,
  ALTER COLUMN "id_submarca" SET DEFAULT nextval('"catalogos_schema"."submarcas_vehiculo_id_submarca_seq"');

ALTER TABLE "catalogos_schema"."modelos_vehiculo" 
  ALTER COLUMN "id_modelo" DROP IDENTITY,
  ALTER COLUMN "id_modelo" SET DEFAULT nextval('"catalogos_schema"."modelos_vehiculo_id_modelo_seq"');

ALTER TABLE "catalogos_schema"."anios_vehiculo" 
  ALTER COLUMN "id_anio" DROP IDENTITY,
  ALTER COLUMN "id_anio" SET DEFAULT nextval('"catalogos_schema"."anios_vehiculo_id_anio_seq"');

ALTER TABLE "catalogos_schema"."colores_vehiculo" 
  ALTER COLUMN "id_color" DROP IDENTITY,
  ALTER COLUMN "id_color" SET DEFAULT nextval('"catalogos_schema"."colores_vehiculo_id_color_seq"');

ALTER TABLE "catalogos_schema"."tipos_vehiculo" 
  ALTER COLUMN "id_tipo_vehiculo" DROP IDENTITY,
  ALTER COLUMN "id_tipo_vehiculo" SET DEFAULT nextval('"catalogos_schema"."tipos_vehiculo_id_tipo_vehiculo_seq"');

ALTER TABLE "catalogos_schema"."usos_vehiculo" 
  ALTER COLUMN "id_uso_vehiculo" DROP IDENTITY,
  ALTER COLUMN "id_uso_vehiculo" SET DEFAULT nextval('"catalogos_schema"."usos_vehiculo_id_uso_vehiculo_seq"');

ALTER TABLE "catalogos_schema"."entidades_federativas" 
  ALTER COLUMN "id_entidad" DROP IDENTITY,
  ALTER COLUMN "id_entidad" SET DEFAULT nextval('"catalogos_schema"."entidades_federativas_id_entidad_seq"');

ALTER TABLE "catalogos_schema"."estados" 
  ALTER COLUMN "id_estado" DROP IDENTITY,
  ALTER COLUMN "id_estado" SET DEFAULT nextval('"catalogos_schema"."estados_id_estado_seq"');

ALTER TABLE "catalogos_schema"."objetos_retiro" 
  ALTER COLUMN "id_objeto_retiro" DROP IDENTITY,
  ALTER COLUMN "id_objeto_retiro" SET DEFAULT nextval('"catalogos_schema"."objetos_retiro_id_objeto_retiro_seq"');

ALTER TABLE "catalogos_schema"."yardas" 
  ALTER COLUMN "id_yarda" DROP IDENTITY,
  ALTER COLUMN "id_yarda" SET DEFAULT nextval('"catalogos_schema"."yardas_id_yarda_seq"');

ALTER TABLE "catalogos_schema"."gruas" 
  ALTER COLUMN "id_grua" DROP IDENTITY,
  ALTER COLUMN "id_grua" SET DEFAULT nextval('"catalogos_schema"."gruas_id_grua_seq"');

ALTER TABLE "catalogos_schema"."canales_registro" 
  ALTER COLUMN "id_canal_registro" DROP IDENTITY,
  ALTER COLUMN "id_canal_registro" SET DEFAULT nextval('"catalogos_schema"."canales_registro_id_canal_registro_seq"');

ALTER TABLE "catalogos_schema"."categorias_evidencia" 
  ALTER COLUMN "id_categoria_evidencia" DROP IDENTITY,
  ALTER COLUMN "id_categoria_evidencia" SET DEFAULT nextval('"catalogos_schema"."categorias_evidencia_id_categoria_evidencia_seq"');

ALTER TABLE "catalogos_schema"."terminales" 
  ALTER COLUMN "id_terminal" DROP IDENTITY,
  ALTER COLUMN "id_terminal" SET DEFAULT nextval('"catalogos_schema"."terminales_id_terminal_seq"');

-- =====================================================
-- SCHEMA: padrones_schema
-- =====================================================

ALTER TABLE "padrones_schema"."contribuyentes" 
  ALTER COLUMN "id_contribuyente" DROP IDENTITY,
  ALTER COLUMN "id_contribuyente" SET DEFAULT nextval('"padrones_schema"."contribuyentes_id_contribuyente_seq"');

ALTER TABLE "padrones_schema"."datos_fiscales_contribuyentes" 
  ALTER COLUMN "id_datos_fiscales" DROP IDENTITY,
  ALTER COLUMN "id_datos_fiscales" SET DEFAULT nextval('"padrones_schema"."datos_fiscales_contribuyentes_id_datos_fiscales_seq"');

ALTER TABLE "padrones_schema"."direcciones_contribuyentes" 
  ALTER COLUMN "id_direccion" DROP IDENTITY,
  ALTER COLUMN "id_direccion" SET DEFAULT nextval('"padrones_schema"."direcciones_contribuyentes_id_direccion_seq"');

ALTER TABLE "padrones_schema"."contactos_contribuyentes" 
  ALTER COLUMN "id_contacto" DROP IDENTITY,
  ALTER COLUMN "id_contacto" SET DEFAULT nextval('"padrones_schema"."contactos_contribuyentes_id_contacto_seq"');

ALTER TABLE "padrones_schema"."vehiculos_oficiales" 
  ALTER COLUMN "id_vehiculo_oficial" DROP IDENTITY,
  ALTER COLUMN "id_vehiculo_oficial" SET DEFAULT nextval('"padrones_schema"."vehiculos_oficiales_id_vehiculo_oficial_seq"');

-- =====================================================
-- SCHEMA: adeudos_schema
-- =====================================================

ALTER TABLE "adeudos_schema"."adeudos" 
  ALTER COLUMN "id_adeudo" DROP IDENTITY,
  ALTER COLUMN "id_adeudo" SET DEFAULT nextval('"adeudos_schema"."adeudos_id_adeudo_seq"');

ALTER TABLE "adeudos_schema"."adeudo_conceptos" 
  ALTER COLUMN "id_adeudo_concepto" DROP IDENTITY,
  ALTER COLUMN "id_adeudo_concepto" SET DEFAULT nextval('"adeudos_schema"."adeudo_conceptos_id_adeudo_concepto_seq"');

-- =====================================================
-- SCHEMA: infracciones_schema
-- =====================================================

ALTER TABLE "infracciones_schema"."tipos_infraccion" 
  ALTER COLUMN "id_tipo_infraccion" DROP IDENTITY,
  ALTER COLUMN "id_tipo_infraccion" SET DEFAULT nextval('"infracciones_schema"."tipos_infraccion_id_tipo_infraccion_seq"');

ALTER TABLE "infracciones_schema"."direcciones_infracciones" 
  ALTER COLUMN "id_direccion_infraccion" DROP IDENTITY,
  ALTER COLUMN "id_direccion_infraccion" SET DEFAULT nextval('"infracciones_schema"."direcciones_infracciones_id_direccion_infraccion_seq"');

ALTER TABLE "infracciones_schema"."infractores_no_registrados" 
  ALTER COLUMN "id_infractor_no_registrado" DROP IDENTITY,
  ALTER COLUMN "id_infractor_no_registrado" SET DEFAULT nextval('"infracciones_schema"."infractores_no_registrados_id_infractor_no_registrado_seq"');

ALTER TABLE "infracciones_schema"."vehiculos_infraccion" 
  ALTER COLUMN "id_vehiculo_infraccion" DROP IDENTITY,
  ALTER COLUMN "id_vehiculo_infraccion" SET DEFAULT nextval('"infracciones_schema"."vehiculos_infraccion_id_vehiculo_infraccion_seq"');

ALTER TABLE "infracciones_schema"."infracciones" 
  ALTER COLUMN "id_infraccion" DROP IDENTITY,
  ALTER COLUMN "id_infraccion" SET DEFAULT nextval('"infracciones_schema"."infracciones_id_infraccion_seq"');

ALTER TABLE "infracciones_schema"."evidencias_infraccion" 
  ALTER COLUMN "id_evidencia" DROP IDENTITY,
  ALTER COLUMN "id_evidencia" SET DEFAULT nextval('"infracciones_schema"."evidencias_infraccion_id_evidencia_seq"');

ALTER TABLE "infracciones_schema"."infraccion_conceptos" 
  ALTER COLUMN "id_infraccion_concepto" DROP IDENTITY,
  ALTER COLUMN "id_infraccion_concepto" SET DEFAULT nextval('"infracciones_schema"."infraccion_conceptos_id_infraccion_concepto_seq"');

ALTER TABLE "infracciones_schema"."retiros" 
  ALTER COLUMN "id_retiro" DROP IDENTITY,
  ALTER COLUMN "id_retiro" SET DEFAULT nextval('"infracciones_schema"."retiros_id_retiro_seq"');

-- =====================================================
-- SCHEMA: pagos_schema
-- =====================================================

ALTER TABLE "pagos_schema"."metodos_pago" 
  ALTER COLUMN "id_metodo_pago" DROP IDENTITY,
  ALTER COLUMN "id_metodo_pago" SET DEFAULT nextval('"pagos_schema"."metodos_pago_id_metodo_pago_seq"');

ALTER TABLE "pagos_schema"."cajas" 
  ALTER COLUMN "id_caja" DROP IDENTITY,
  ALTER COLUMN "id_caja" SET DEFAULT nextval('"pagos_schema"."cajas_id_caja_seq"');

ALTER TABLE "pagos_schema"."pagos" 
  ALTER COLUMN "id_pago" DROP IDENTITY,
  ALTER COLUMN "id_pago" SET DEFAULT nextval('"pagos_schema"."pagos_id_pago_seq"');

ALTER TABLE "pagos_schema"."detalles_pago" 
  ALTER COLUMN "id_detalle_pago" DROP IDENTITY,
  ALTER COLUMN "id_detalle_pago" SET DEFAULT nextval('"pagos_schema"."detalles_pago_id_detalle_pago_seq"');

-- =====================================================
-- SCHEMA: descuentos_schema
-- =====================================================

ALTER TABLE "descuentos_schema"."descuentos" 
  ALTER COLUMN "id_descuento" DROP IDENTITY,
  ALTER COLUMN "id_descuento" SET DEFAULT nextval('"descuentos_schema"."descuentos_id_descuento_seq"');

ALTER TABLE "descuentos_schema"."tipo_adeudo_descuento" 
  ALTER COLUMN "id_tipo_adeudo_descuento" DROP IDENTITY,
  ALTER COLUMN "id_tipo_adeudo_descuento" SET DEFAULT nextval('"descuentos_schema"."tipo_adeudo_descuento_id_tipo_adeudo_descuento_seq"');

ALTER TABLE "descuentos_schema"."concepto_descuento" 
  ALTER COLUMN "id_concepto_descuento" DROP IDENTITY,
  ALTER COLUMN "id_concepto_descuento" SET DEFAULT nextval('"descuentos_schema"."concepto_descuento_id_concepto_descuento_seq"');

ALTER TABLE "descuentos_schema"."descuentos_aplicados" 
  ALTER COLUMN "id_descuento_aplicado" DROP IDENTITY,
  ALTER COLUMN "id_descuento_aplicado" SET DEFAULT nextval('"descuentos_schema"."descuentos_aplicados_id_descuento_aplicado_seq"');

-- =====================================================
-- SCHEMA: reincidencias_schema
-- =====================================================

ALTER TABLE "reincidencias_schema"."configuracion_reincidencias" 
  ALTER COLUMN "id_config_reincidencia" DROP IDENTITY,
  ALTER COLUMN "id_config_reincidencia" SET DEFAULT nextval('"reincidencias_schema"."configuracion_reincidencias_id_config_reincidencia_seq"');

-- =====================================================
-- SCHEMA: facturacion_schema
-- =====================================================

ALTER TABLE "facturacion_schema"."receptores_facturacion" 
  ALTER COLUMN "id_receptor" DROP IDENTITY,
  ALTER COLUMN "id_receptor" SET DEFAULT nextval('"facturacion_schema"."receptores_facturacion_id_receptor_seq"');

ALTER TABLE "facturacion_schema"."facturas" 
  ALTER COLUMN "id_factura" DROP IDENTITY,
  ALTER COLUMN "id_factura" SET DEFAULT nextval('"facturacion_schema"."facturas_id_factura_seq"');

ALTER TABLE "facturacion_schema"."conceptos_factura" 
  ALTER COLUMN "id_concepto_factura" DROP IDENTITY,
  ALTER COLUMN "id_concepto_factura" SET DEFAULT nextval('"facturacion_schema"."conceptos_factura_id_concepto_factura_seq"');

ALTER TABLE "facturacion_schema"."facturas_adeudos" 
  ALTER COLUMN "id_factura_adeudo" DROP IDENTITY,
  ALTER COLUMN "id_factura_adeudo" SET DEFAULT nextval('"facturacion_schema"."facturas_adeudos_id_factura_adeudo_seq"');

-- =====================================================
-- SCHEMA: public
-- =====================================================

ALTER TABLE "public"."assistant_page_embeddings" 
  ALTER COLUMN "id" DROP IDENTITY,
  ALTER COLUMN "id" SET DEFAULT nextval('"public"."assistant_page_embeddings_id_seq"');

ALTER TABLE "public"."assistant_user_activities" 
  ALTER COLUMN "id" DROP IDENTITY,
  ALTER COLUMN "id" SET DEFAULT nextval('"public"."assistant_user_activities_id_seq"');

ALTER TABLE "public"."assistant_alert_rules" 
  ALTER COLUMN "id" DROP IDENTITY,
  ALTER COLUMN "id" SET DEFAULT nextval('"public"."assistant_alert_rules_id_seq"');

ALTER TABLE "public"."assistant_alerts" 
  ALTER COLUMN "id" DROP IDENTITY,
  ALTER COLUMN "id" SET DEFAULT nextval('"public"."assistant_alerts_id_seq"');

ALTER TABLE "public"."assistant_insights" 
  ALTER COLUMN "id" DROP IDENTITY,
  ALTER COLUMN "id" SET DEFAULT nextval('"public"."assistant_insights_id_seq"');

-- =====================================================
-- FIN DE LA REVERSIÓN
-- =====================================================
