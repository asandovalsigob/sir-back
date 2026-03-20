-- =====================================================
-- SCRIPT DE VERIFICACIÓN: Migración SERIAL -> IDENTITY
-- =====================================================
-- Este script verifica el estado de las columnas
-- antes o después de la migración
-- =====================================================

-- Consulta para ver todas las columnas con SERIAL (antes de migración)
-- o IDENTITY (después de migración)
SELECT 
    schemaname,
    tablename,
    columnname,
    CASE 
        WHEN columndefault LIKE 'nextval%' THEN 'SERIAL'
        ELSE 'OTHER'
    END as column_type,
    columndefault,
    attidentity as identity_type
FROM (
    SELECT 
        n.nspname as schemaname,
        c.relname as tablename,
        a.attname as columnname,
        pg_get_expr(ad.adbin, ad.adrelid) as columndefault,
        a.attidentity
    FROM pg_attribute a
    JOIN pg_class c ON a.attrelid = c.oid
    JOIN pg_namespace n ON c.relnamespace = n.oid
    LEFT JOIN pg_attrdef ad ON a.attrelid = ad.adrelid AND a.attnum = ad.adnum
    WHERE a.attnum > 0 
    AND NOT a.attisdropped
    AND a.attname LIKE '%id%'
    AND n.nspname IN (
        'global_sistema', 
        'tepic_municipal', 
        'catalogos_schema', 
        'padrones_schema',
        'adeudos_schema',
        'infracciones_schema',
        'pagos_schema',
        'descuentos_schema',
        'reincidencias_schema',
        'facturacion_schema',
        'public'
    )
) subq
WHERE columndefault LIKE 'nextval%' OR attidentity != ''
ORDER BY schemaname, tablename, columnname;

-- =====================================================
-- Consulta simplificada para verificar IDENTITY
-- =====================================================
-- Esta consulta muestra solo las columnas IDENTITY después de la migración
SELECT 
    n.nspname as schema_name,
    c.relname as table_name,
    a.attname as column_name,
    CASE a.attidentity
        WHEN 'a' THEN 'ALWAYS'
        WHEN 'd' THEN 'BY DEFAULT'
        ELSE 'NO'
    END as identity_generation,
    seq.seqtypid::regtype as sequence_type,
    seq.seqstart as sequence_start,
    seq.seqincrement as sequence_increment,
    seq.last_value as current_value
FROM pg_attribute a
JOIN pg_class c ON a.attrelid = c.oid
JOIN pg_namespace n ON c.relnamespace = n.oid
LEFT JOIN pg_sequence seq ON seq.seqrelid = (
    SELECT objid 
    FROM pg_depend 
    WHERE refobjid = a.attrelid 
    AND refobjsubid = a.attnum 
    AND deptype = 'i'
    LIMIT 1
)
WHERE a.attidentity IN ('a', 'd')
AND n.nspname IN (
    'global_sistema', 
    'tepic_municipal', 
    'catalogos_schema', 
    'padrones_schema',
    'adeudos_schema',
    'infracciones_schema',
    'pagos_schema',
    'descuentos_schema',
    'reincidencias_schema',
    'facturacion_schema',
    'public'
)
ORDER BY n.nspname, c.relname;

-- =====================================================
-- Verificar que no hay conflictos de secuencias
-- =====================================================
SELECT 
    schemaname,
    sequencename,
    last_value,
    CASE 
        WHEN sequencename LIKE '%_seq' THEN 'OLD SERIAL SEQUENCE (puede eliminarse)'
        ELSE 'IDENTITY SEQUENCE'
    END as sequence_type
FROM pg_sequences
WHERE schemaname IN (
    'global_sistema', 
    'tepic_municipal', 
    'catalogos_schema', 
    'padrones_schema',
    'adeudos_schema',
    'infracciones_schema',
    'pagos_schema',
    'descuentos_schema',
    'reincidencias_schema',
    'facturacion_schema',
    'public'
)
ORDER BY schemaname, sequencename;

-- =====================================================
-- Contar tablas por tipo de ID
-- =====================================================
SELECT 
    'TOTAL TABLAS CON SERIAL' as tipo,
    COUNT(*) as total
FROM pg_attribute a
JOIN pg_class c ON a.attrelid = c.oid
JOIN pg_namespace n ON c.relnamespace = n.oid
LEFT JOIN pg_attrdef ad ON a.attrelid = ad.adrelid AND a.attnum = ad.adnum
WHERE a.attnum > 0 
AND NOT a.attisdropped
AND pg_get_expr(ad.adbin, ad.adrelid) LIKE 'nextval%'
AND n.nspname IN (
    'global_sistema', 'tepic_municipal', 'catalogos_schema', 'padrones_schema',
    'adeudos_schema', 'infracciones_schema', 'pagos_schema', 'descuentos_schema',
    'reincidencias_schema', 'facturacion_schema', 'public'
)

UNION ALL

SELECT 
    'TOTAL TABLAS CON IDENTITY' as tipo,
    COUNT(*) as total
FROM pg_attribute a
JOIN pg_class c ON a.attrelid = c.oid
JOIN pg_namespace n ON c.relnamespace = n.oid
WHERE a.attidentity IN ('a', 'd')
AND n.nspname IN (
    'global_sistema', 'tepic_municipal', 'catalogos_schema', 'padrones_schema',
    'adeudos_schema', 'infracciones_schema', 'pagos_schema', 'descuentos_schema',
    'reincidencias_schema', 'facturacion_schema', 'public'
);

-- =====================================================
-- Test de inserción (opcional - ejecutar en transacción)
-- =====================================================
-- BEGIN;
-- 
-- -- Test insert en una tabla (ejemplo: estados_adeudo)
-- INSERT INTO "catalogos_schema"."estados_adeudo" 
--   (codigo, nombre, descripcion, id_usuario_creacion)
-- VALUES 
--   ('TEST', 'Test Estado', 'Prueba de IDENTITY', 1);
-- 
-- -- Ver el ID generado
-- SELECT * FROM "catalogos_schema"."estados_adeudo" WHERE codigo = 'TEST';
-- 
-- -- Revertir la prueba
-- ROLLBACK;

-- =====================================================
-- FIN DE VERIFICACIÓN
-- =====================================================
