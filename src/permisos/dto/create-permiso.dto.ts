import { IsBoolean, IsOptional, IsString, IsNumber, IsObject, MaxLength, Min, Max, IsInt, IsPositive } from 'class-validator';

export class CreatePermisoDto {
  @IsInt()
  @IsPositive()
  id_rol: number;

  @IsInt()
  @IsPositive()
  id_modulo_accion: number;

  @IsOptional()
  @IsBoolean()
  permitido?: boolean;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  limitacion_monetaria?: number;

  @IsOptional()
  @IsObject()
  limitacion_horario?: any;

  @IsOptional()
  @IsObject()
  limitacion_territorial?: any;

  @IsOptional()
  @IsBoolean()
  requiere_autorizacion?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  nivel_autorizacion_requerido?: string;

  @IsOptional()
  @IsObject()
  condiciones_especiales?: any;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
