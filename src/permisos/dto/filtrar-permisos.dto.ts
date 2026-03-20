import { IsOptional, IsBoolean, IsString, MaxLength, IsInt, IsPositive } from 'class-validator';

export class FiltrarPermisosDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  id_rol?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  id_modulo?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  id_modulo_accion?: number;

  @IsOptional()
  @IsBoolean()
  permitido?: boolean;

  @IsOptional()
  @IsBoolean()
  requiere_autorizacion?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  nivel_autorizacion_requerido?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  categoria_modulo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  nivel_criticidad?: string;
}
