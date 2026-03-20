import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsInt, IsObject, MaxLength, Min, Max } from 'class-validator';

export class CreateRolDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  codigo: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  descripcion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  categoria?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  nivel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  departamento?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000)
  prioridad_orden?: number;

  @IsOptional()
  @IsBoolean()
  es_rol_principal?: boolean;

  @IsOptional()
  @IsBoolean()
  puede_ser_por_defecto?: boolean;

  @IsOptional()
  @IsBoolean()
  requiere_aprobacion?: boolean;

  @IsOptional()
  @IsObject()
  limites_generales?: any;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
