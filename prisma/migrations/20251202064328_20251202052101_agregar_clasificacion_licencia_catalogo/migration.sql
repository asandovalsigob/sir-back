-- DropForeignKey
ALTER TABLE "catalogos_schema"."oficiales" DROP CONSTRAINT "oficiales_id_usuario_fkey";

-- DropForeignKey
ALTER TABLE "infracciones_schema"."infractores_no_registrados" DROP CONSTRAINT "infractores_no_registrados_id_clasificacion_licencia_fkey";

-- AddForeignKey
ALTER TABLE "catalogos_schema"."oficiales" ADD CONSTRAINT "oficiales_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "tepic_municipal"."usuarios"("id_usuario") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infractores_no_registrados" ADD CONSTRAINT "infractores_no_registrados_id_clasificacion_licencia_fkey" FOREIGN KEY ("id_clasificacion_licencia") REFERENCES "catalogos_schema"."clasificacion_licencia"("id_clasificacion_licencia") ON DELETE SET NULL ON UPDATE CASCADE;
