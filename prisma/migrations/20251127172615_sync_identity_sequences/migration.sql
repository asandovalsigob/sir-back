-- =====================================================
-- SINCRONIZAR SECUENCIAS IDENTITY
-- =====================================================
-- Este script sincroniza las secuencias IDENTITY con los
-- valores máximos actuales de cada tabla.
-- 
-- CONTEXTO: Después de convertir SERIAL a IDENTITY,
-- PostgreSQL crea nuevas secuencias que empiezan en 1.
-- Este script las actualiza al valor correcto.
-- =====================================================

-- SCHEMA: global_sistema
SELECT setval(pg_get_serial_sequence('"global_sistema"."empresa_subscripciones"', 'id_subscripcion'), COALESCE((SELECT MAX(id_subscripcion) FROM "global_sistema"."empresa_subscripciones"), 1), true);
SELECT setval(pg_get_serial_sequence('"global_sistema"."empresas"', 'id_empresa'), COALESCE((SELECT MAX(id_empresa) FROM "global_sistema"."empresas"), 1), true);
SELECT setval(pg_get_serial_sequence('"global_sistema"."horarios"', 'id_horario'), COALESCE((SELECT MAX(id_horario) FROM "global_sistema"."horarios"), 1), true);
SELECT setval(pg_get_serial_sequence('"global_sistema"."modulo_acciones"', 'id_modulo_accion'), COALESCE((SELECT MAX(id_modulo_accion) FROM "global_sistema"."modulo_acciones"), 1), true);
SELECT setval(pg_get_serial_sequence('"global_sistema"."modulos"', 'id_modulo'), COALESCE((SELECT MAX(id_modulo) FROM "global_sistema"."modulos"), 1), true);
SELECT setval(pg_get_serial_sequence('"global_sistema"."plan_modulos"', 'id_plan_modulo'), COALESCE((SELECT MAX(id_plan_modulo) FROM "global_sistema"."plan_modulos"), 1), true);
SELECT setval(pg_get_serial_sequence('"global_sistema"."planes"', 'id_plan'), COALESCE((SELECT MAX(id_plan) FROM "global_sistema"."planes"), 1), true);

-- SCHEMA: tepic_municipal
SELECT setval(pg_get_serial_sequence('"tepic_municipal"."activity_config"', 'id'), COALESCE((SELECT MAX(id) FROM "tepic_municipal"."activity_config"), 1), true);
SELECT setval(pg_get_serial_sequence('"tepic_municipal"."log_actividades"', 'id_actividad'), COALESCE((SELECT MAX(id_actividad) FROM "tepic_municipal"."log_actividades"), 1), true);
SELECT setval(pg_get_serial_sequence('"tepic_municipal"."permisos"', 'id_permiso'), COALESCE((SELECT MAX(id_permiso) FROM "tepic_municipal"."permisos"), 1), true);
SELECT setval(pg_get_serial_sequence('"tepic_municipal"."roles"', 'id_rol'), COALESCE((SELECT MAX(id_rol) FROM "tepic_municipal"."roles"), 1), true);
SELECT setval(pg_get_serial_sequence('"tepic_municipal"."sesiones"', 'id_sesion'), COALESCE((SELECT MAX(id_sesion) FROM "tepic_municipal"."sesiones"), 1), true);
SELECT setval(pg_get_serial_sequence('"tepic_municipal"."usuario_roles"', 'id_usuario_rol'), COALESCE((SELECT MAX(id_usuario_rol) FROM "tepic_municipal"."usuario_roles"), 1), true);
SELECT setval(pg_get_serial_sequence('"tepic_municipal"."usuarios"', 'id_usuario'), COALESCE((SELECT MAX(id_usuario) FROM "tepic_municipal"."usuarios"), 1), true);

-- SCHEMA: catalogos_schema
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."ley_ingresos"', 'id_ley_ingresos'), COALESCE((SELECT MAX(id_ley_ingresos) FROM "catalogos_schema"."ley_ingresos"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."articulos_ley_ingresos"', 'id_articulo_ley'), COALESCE((SELECT MAX(id_articulo_ley) FROM "catalogos_schema"."articulos_ley_ingresos"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."valores_uma"', 'id_valor_uma'), COALESCE((SELECT MAX(id_valor_uma) FROM "catalogos_schema"."valores_uma"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."tipos_adeudo"', 'id_tipo_adeudo'), COALESCE((SELECT MAX(id_tipo_adeudo) FROM "catalogos_schema"."tipos_adeudo"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."estados_adeudo"', 'id_estado'), COALESCE((SELECT MAX(id_estado) FROM "catalogos_schema"."estados_adeudo"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."fundamentos_legales"', 'id_fundamento'), COALESCE((SELECT MAX(id_fundamento) FROM "catalogos_schema"."fundamentos_legales"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."conceptos_adeudo"', 'id_concepto'), COALESCE((SELECT MAX(id_concepto) FROM "catalogos_schema"."conceptos_adeudo"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."oficiales"', 'id_oficial'), COALESCE((SELECT MAX(id_oficial) FROM "catalogos_schema"."oficiales"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."patrullas"', 'id_patrulla'), COALESCE((SELECT MAX(id_patrulla) FROM "catalogos_schema"."patrullas"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."marcas_vehiculo"', 'id_marca'), COALESCE((SELECT MAX(id_marca) FROM "catalogos_schema"."marcas_vehiculo"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."submarcas_vehiculo"', 'id_submarca'), COALESCE((SELECT MAX(id_submarca) FROM "catalogos_schema"."submarcas_vehiculo"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."modelos_vehiculo"', 'id_modelo'), COALESCE((SELECT MAX(id_modelo) FROM "catalogos_schema"."modelos_vehiculo"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."anios_vehiculo"', 'id_anio'), COALESCE((SELECT MAX(id_anio) FROM "catalogos_schema"."anios_vehiculo"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."colores_vehiculo"', 'id_color'), COALESCE((SELECT MAX(id_color) FROM "catalogos_schema"."colores_vehiculo"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."tipos_vehiculo"', 'id_tipo_vehiculo'), COALESCE((SELECT MAX(id_tipo_vehiculo) FROM "catalogos_schema"."tipos_vehiculo"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."usos_vehiculo"', 'id_uso_vehiculo'), COALESCE((SELECT MAX(id_uso_vehiculo) FROM "catalogos_schema"."usos_vehiculo"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."entidades_federativas"', 'id_entidad'), COALESCE((SELECT MAX(id_entidad) FROM "catalogos_schema"."entidades_federativas"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."estados"', 'id_estado'), COALESCE((SELECT MAX(id_estado) FROM "catalogos_schema"."estados"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."objetos_retiro"', 'id_objeto_retiro'), COALESCE((SELECT MAX(id_objeto_retiro) FROM "catalogos_schema"."objetos_retiro"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."yardas"', 'id_yarda'), COALESCE((SELECT MAX(id_yarda) FROM "catalogos_schema"."yardas"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."gruas"', 'id_grua'), COALESCE((SELECT MAX(id_grua) FROM "catalogos_schema"."gruas"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."canales_registro"', 'id_canal_registro'), COALESCE((SELECT MAX(id_canal_registro) FROM "catalogos_schema"."canales_registro"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."categorias_evidencia"', 'id_categoria_evidencia'), COALESCE((SELECT MAX(id_categoria_evidencia) FROM "catalogos_schema"."categorias_evidencia"), 1), true);
SELECT setval(pg_get_serial_sequence('"catalogos_schema"."terminales"', 'id_terminal'), COALESCE((SELECT MAX(id_terminal) FROM "catalogos_schema"."terminales"), 1), true);

-- SCHEMA: padrones_schema
SELECT setval(pg_get_serial_sequence('"padrones_schema"."contribuyentes"', 'id_contribuyente'), COALESCE((SELECT MAX(id_contribuyente) FROM "padrones_schema"."contribuyentes"), 1), true);
SELECT setval(pg_get_serial_sequence('"padrones_schema"."datos_fiscales_contribuyentes"', 'id_datos_fiscales'), COALESCE((SELECT MAX(id_datos_fiscales) FROM "padrones_schema"."datos_fiscales_contribuyentes"), 1), true);
SELECT setval(pg_get_serial_sequence('"padrones_schema"."direcciones_contribuyentes"', 'id_direccion'), COALESCE((SELECT MAX(id_direccion) FROM "padrones_schema"."direcciones_contribuyentes"), 1), true);
SELECT setval(pg_get_serial_sequence('"padrones_schema"."contactos_contribuyentes"', 'id_contacto'), COALESCE((SELECT MAX(id_contacto) FROM "padrones_schema"."contactos_contribuyentes"), 1), true);
SELECT setval(pg_get_serial_sequence('"padrones_schema"."vehiculos_oficiales"', 'id_vehiculo_oficial'), COALESCE((SELECT MAX(id_vehiculo_oficial) FROM "padrones_schema"."vehiculos_oficiales"), 1), true);

-- SCHEMA: adeudos_schema
SELECT setval(pg_get_serial_sequence('"adeudos_schema"."adeudos"', 'id_adeudo'), COALESCE((SELECT MAX(id_adeudo) FROM "adeudos_schema"."adeudos"), 1), true);
SELECT setval(pg_get_serial_sequence('"adeudos_schema"."adeudo_conceptos"', 'id_adeudo_concepto'), COALESCE((SELECT MAX(id_adeudo_concepto) FROM "adeudos_schema"."adeudo_conceptos"), 1), true);

-- SCHEMA: infracciones_schema
SELECT setval(pg_get_serial_sequence('"infracciones_schema"."tipos_infraccion"', 'id_tipo_infraccion'), COALESCE((SELECT MAX(id_tipo_infraccion) FROM "infracciones_schema"."tipos_infraccion"), 1), true);
SELECT setval(pg_get_serial_sequence('"infracciones_schema"."direcciones_infracciones"', 'id_direccion_infraccion'), COALESCE((SELECT MAX(id_direccion_infraccion) FROM "infracciones_schema"."direcciones_infracciones"), 1), true);
SELECT setval(pg_get_serial_sequence('"infracciones_schema"."infractores_no_registrados"', 'id_infractor_no_registrado'), COALESCE((SELECT MAX(id_infractor_no_registrado) FROM "infracciones_schema"."infractores_no_registrados"), 1), true);
SELECT setval(pg_get_serial_sequence('"infracciones_schema"."vehiculos_infraccion"', 'id_vehiculo_infraccion'), COALESCE((SELECT MAX(id_vehiculo_infraccion) FROM "infracciones_schema"."vehiculos_infraccion"), 1), true);
SELECT setval(pg_get_serial_sequence('"infracciones_schema"."infracciones"', 'id_infraccion'), COALESCE((SELECT MAX(id_infraccion) FROM "infracciones_schema"."infracciones"), 1), true);
SELECT setval(pg_get_serial_sequence('"infracciones_schema"."evidencias_infraccion"', 'id_evidencia'), COALESCE((SELECT MAX(id_evidencia) FROM "infracciones_schema"."evidencias_infraccion"), 1), true);
SELECT setval(pg_get_serial_sequence('"infracciones_schema"."infraccion_conceptos"', 'id_infraccion_concepto'), COALESCE((SELECT MAX(id_infraccion_concepto) FROM "infracciones_schema"."infraccion_conceptos"), 1), true);
SELECT setval(pg_get_serial_sequence('"infracciones_schema"."retiros"', 'id_retiro'), COALESCE((SELECT MAX(id_retiro) FROM "infracciones_schema"."retiros"), 1), true);

-- SCHEMA: pagos_schema
SELECT setval(pg_get_serial_sequence('"pagos_schema"."metodos_pago"', 'id_metodo_pago'), COALESCE((SELECT MAX(id_metodo_pago) FROM "pagos_schema"."metodos_pago"), 1), true);
SELECT setval(pg_get_serial_sequence('"pagos_schema"."cajas"', 'id_caja'), COALESCE((SELECT MAX(id_caja) FROM "pagos_schema"."cajas"), 1), true);
SELECT setval(pg_get_serial_sequence('"pagos_schema"."pagos"', 'id_pago'), COALESCE((SELECT MAX(id_pago) FROM "pagos_schema"."pagos"), 1), true);
SELECT setval(pg_get_serial_sequence('"pagos_schema"."detalles_pago"', 'id_detalle_pago'), COALESCE((SELECT MAX(id_detalle_pago) FROM "pagos_schema"."detalles_pago"), 1), true);

-- SCHEMA: descuentos_schema
SELECT setval(pg_get_serial_sequence('"descuentos_schema"."descuentos"', 'id_descuento'), COALESCE((SELECT MAX(id_descuento) FROM "descuentos_schema"."descuentos"), 1), true);
SELECT setval(pg_get_serial_sequence('"descuentos_schema"."tipo_adeudo_descuento"', 'id_tipo_adeudo_descuento'), COALESCE((SELECT MAX(id_tipo_adeudo_descuento) FROM "descuentos_schema"."tipo_adeudo_descuento"), 1), true);
SELECT setval(pg_get_serial_sequence('"descuentos_schema"."concepto_descuento"', 'id_concepto_descuento'), COALESCE((SELECT MAX(id_concepto_descuento) FROM "descuentos_schema"."concepto_descuento"), 1), true);
SELECT setval(pg_get_serial_sequence('"descuentos_schema"."descuentos_aplicados"', 'id_descuento_aplicado'), COALESCE((SELECT MAX(id_descuento_aplicado) FROM "descuentos_schema"."descuentos_aplicados"), 1), true);

-- SCHEMA: reincidencias_schema
SELECT setval(pg_get_serial_sequence('"reincidencias_schema"."configuracion_reincidencias"', 'id_config_reincidencia'), COALESCE((SELECT MAX(id_config_reincidencia) FROM "reincidencias_schema"."configuracion_reincidencias"), 1), true);

-- SCHEMA: facturacion_schema
SELECT setval(pg_get_serial_sequence('"facturacion_schema"."receptores_facturacion"', 'id_receptor'), COALESCE((SELECT MAX(id_receptor) FROM "facturacion_schema"."receptores_facturacion"), 1), true);
SELECT setval(pg_get_serial_sequence('"facturacion_schema"."facturas"', 'id_factura'), COALESCE((SELECT MAX(id_factura) FROM "facturacion_schema"."facturas"), 1), true);
SELECT setval(pg_get_serial_sequence('"facturacion_schema"."conceptos_factura"', 'id_concepto_factura'), COALESCE((SELECT MAX(id_concepto_factura) FROM "facturacion_schema"."conceptos_factura"), 1), true);
SELECT setval(pg_get_serial_sequence('"facturacion_schema"."facturas_adeudos"', 'id_factura_adeudo'), COALESCE((SELECT MAX(id_factura_adeudo) FROM "facturacion_schema"."facturas_adeudos"), 1), true);

-- SCHEMA: public
SELECT setval(pg_get_serial_sequence('"public"."assistant_page_embeddings"', 'id'), COALESCE((SELECT MAX(id) FROM "public"."assistant_page_embeddings"), 1), true);
SELECT setval(pg_get_serial_sequence('"public"."assistant_user_activities"', 'id'), COALESCE((SELECT MAX(id) FROM "public"."assistant_user_activities"), 1), true);
SELECT setval(pg_get_serial_sequence('"public"."assistant_alert_rules"', 'id'), COALESCE((SELECT MAX(id) FROM "public"."assistant_alert_rules"), 1), true);
SELECT setval(pg_get_serial_sequence('"public"."assistant_alerts"', 'id'), COALESCE((SELECT MAX(id) FROM "public"."assistant_alerts"), 1), true);
SELECT setval(pg_get_serial_sequence('"public"."assistant_insights"', 'id'), COALESCE((SELECT MAX(id) FROM "public"."assistant_insights"), 1), true);