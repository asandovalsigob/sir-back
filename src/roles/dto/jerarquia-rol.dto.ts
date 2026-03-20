import { IsOptional, IsString, IsBoolean, IsArray, ValidateNested, IsInt, Min, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class ActualizarJerarquiaDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RolJerarquiaDto)
  roles: RolJerarquiaDto[];
}

export class RolJerarquiaDto {
  @IsInt()
  @IsPositive()
  id_rol: number;

  @IsInt()
  @Min(1)
  prioridad_orden: number;
}

export class FiltrarRolesDto {
  @IsOptional()
  @IsString()
  categoria?: string;

  @IsOptional()
  @IsString()
  departamento?: string;

  @IsOptional()
  @IsString()
  nivel?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsOptional()
  @IsBoolean()
  es_rol_principal?: boolean;

  @IsOptional()
  @IsBoolean()
  puede_ser_por_defecto?: boolean;
}
