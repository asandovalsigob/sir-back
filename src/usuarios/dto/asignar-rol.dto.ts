import { IsOptional, IsBoolean, IsDateString, IsInt, Min, Max, IsObject, IsPositive } from 'class-validator';
import { Transform } from 'class-transformer';

export class AsignarRolDto {
  @IsInt()
  @IsPositive()
  id_rol: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  prioridad_usuario?: number;

  @IsOptional()
  @IsBoolean()
  es_rol_principal?: boolean;

  @IsOptional()
  @IsInt()
  @IsPositive()
  id_horario_especifico?: number;

  @IsOptional()
  @IsObject()
  contexto_especifico?: any;

  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return new Date(value + 'T00:00:00.000Z').toISOString();
      }
      return value;
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    return value;
  })
  fecha_inicio?: string;

  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return new Date(value + 'T00:00:00.000Z').toISOString();
      }
      return value;
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    return value;
  })
  fecha_fin?: string;

  @IsOptional()
  @IsObject()
  limites_personalizados?: any;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
