import { IsOptional, IsString, IsInt, IsBoolean, IsDateString, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class FiltrarLogActividadesDto {
  @IsOptional()
  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  id_usuario?: number;

  @IsOptional()
  @IsInt({ message: 'El ID de sesión debe ser un número entero' })
  id_sesion?: number;

  @IsOptional()
  @IsInt({ message: 'El ID del módulo-acción debe ser un número entero' })
  id_modulo_accion?: number;

  @IsOptional()
  @IsInt({ message: 'El ID del módulo debe ser un número entero' })
  id_modulo?: number;

  @IsOptional()
  @IsInt({ message: 'El ID del rol utilizado debe ser un número entero' })
  id_rol_utilizado?: number;

  @IsOptional()
  @IsString({ message: 'La categoría del módulo debe ser una cadena de texto' })
  @MaxLength(50, { message: 'La categoría no puede exceder los 50 caracteres' })
  @Transform(({ value }) => value?.trim())
  categoria_modulo?: string;

  @IsOptional()
  @IsString({ message: 'El resultado debe ser una cadena de texto' })
  @MaxLength(20, { message: 'El resultado no puede exceder los 20 caracteres' })
  @Transform(({ value }) => value?.trim())
  resultado?: string;

  @IsOptional()
  @IsBoolean({ message: 'requirio_autorizacion debe ser un valor booleano' })
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  requirio_autorizacion?: boolean;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha de inicio debe ser una fecha válida' })
  fecha_inicio?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha de fin debe ser una fecha válida' })
  fecha_fin?: string;

  @IsOptional()
  @IsString({ message: 'El término de búsqueda debe ser una cadena de texto' })
  @MaxLength(100, { message: 'El término de búsqueda no puede exceder los 100 caracteres' })
  @Transform(({ value }) => value?.trim())
  buscar?: string;

  @IsOptional()
  @IsString({ message: 'El campo de ordenamiento debe ser una cadena de texto' })
  @Transform(({ value }) => value?.trim())
  orden_por?: string;

  @IsOptional()
  @IsString({ message: 'La dirección del ordenamiento debe ser "asc" o "desc"' })
  @Transform(({ value }) => value?.trim())
  direccion?: 'asc' | 'desc';

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  limite?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  pagina?: number;
}
