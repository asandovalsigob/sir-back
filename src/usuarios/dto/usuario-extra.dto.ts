import { IsString, IsOptional, IsInt, Min, IsBoolean } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class FiltrarUsuariosDto {
  @IsOptional()
  @IsString()
  id_empresa?: string;

  @IsOptional()
  @IsString()
  departamento?: string;

  @IsOptional()
  @IsString()
  puesto?: string;

  @IsOptional()
  @IsString()
  nivel?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  activo?: boolean;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  nombre?: string;

  @IsOptional()
  @IsString()
  numero_empleado?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize?: number;
}

export class AsignarRolDto {
  id_rol: number;
  prioridad_usuario?: number;
  es_rol_principal?: boolean;
  id_horario_especifico?: number;
  contexto_especifico?: any;
  fecha_inicio: Date;
  fecha_fin?: Date;
  limites_personalizados?: any;
  autorizado_por?: string;
}

export class CambiarPasswordDto {
  password_actual: string;
  password_nueva: string;
  confirmar_password: string;
}
