-- AlterTable
ALTER TABLE "catalogos_schema"."oficiales" ADD COLUMN     "id_usuario" INTEGER;

-- AlterTable
ALTER TABLE "infracciones_schema"."infractores_no_registrados" ADD COLUMN     "fecha_expiracion_licencia" TIMESTAMP(3),
ADD COLUMN     "id_clasificacion_licencia" INTEGER;

-- AlterTable
ALTER TABLE "infracciones_schema"."vehiculos_infraccion" ADD COLUMN     "propietario_vehiculo" VARCHAR(200);

-- CreateTable
CREATE TABLE "catalogos_schema"."clasificacion_licencia" (
    "id_clasificacion_licencia" INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "clasificacion_licencia_pkey" PRIMARY KEY ("id_clasificacion_licencia")
);

-- CreateIndex
CREATE INDEX "infractores_no_registrados_id_clasificacion_licencia_idx" ON "infracciones_schema"."infractores_no_registrados"("id_clasificacion_licencia");

-- AddForeignKey
ALTER TABLE "catalogos_schema"."oficiales" ADD CONSTRAINT "oficiales_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "tepic_municipal"."usuarios"("id_usuario") DEFERRABLE INITIALLY DEFERRED;

-- AddForeignKey
ALTER TABLE "infracciones_schema"."infractores_no_registrados" ADD CONSTRAINT "infractores_no_registrados_id_clasificacion_licencia_fkey" FOREIGN KEY ("id_clasificacion_licencia") REFERENCES "catalogos_schema"."clasificacion_licencia"("id_clasificacion_licencia") DEFERRABLE INITIALLY DEFERRED;
