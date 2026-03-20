-- CreateTable
CREATE TABLE "catalogos_schema"."estados_retiro" (
    "id_estado_retiro" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_usuario_creacion" INTEGER NOT NULL,
    "id_usuario_ultima_actualizacion" INTEGER,

    CONSTRAINT "estados_retiro_pkey" PRIMARY KEY ("id_estado_retiro")
);

-- CreateIndex
CREATE UNIQUE INDEX "estados_retiro_codigo_key" ON "catalogos_schema"."estados_retiro"("codigo");

-- CreateIndex
CREATE INDEX "estados_retiro_codigo_idx" ON "catalogos_schema"."estados_retiro"("codigo");
