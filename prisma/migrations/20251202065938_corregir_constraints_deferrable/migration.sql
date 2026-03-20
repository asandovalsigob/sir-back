-- Corregir constraints para usar DEFERRABLE INITIALLY DEFERRED

-- DropForeignKey
ALTER TABLE "catalogos_schema"."oficiales" DROP CONSTRAINT "oficiales_id_usuario_fkey";

-- DropForeignKey
ALTER TABLE "infracciones_schema"."infractores_no_registrados" DROP CONSTRAINT "infractores_no_registrados_id_clasificacion_licencia_fkey";

-- AddForeignKey con DEFERRABLE INITIALLY DEFERRED
ALTER TABLE "catalogos_schema"."oficiales" ADD CONSTRAINT "oficiales_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "tepic_municipal"."usuarios"("id_usuario") DEFERRABLE INITIALLY DEFERRED;

-- AddForeignKey con DEFERRABLE INITIALLY DEFERRED
ALTER TABLE "infracciones_schema"."infractores_no_registrados" ADD CONSTRAINT "infractores_no_registrados_id_clasificacion_licencia_fkey" FOREIGN KEY ("id_clasificacion_licencia") REFERENCES "catalogos_schema"."clasificacion_licencia"("id_clasificacion_licencia") DEFERRABLE INITIALLY DEFERRED;
