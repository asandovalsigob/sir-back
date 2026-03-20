import { IsString, IsOptional, IsBoolean, IsInt, Length, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateModuloDto {
  @IsString({ message: 'El código debe ser una cadena de texto' })
  @Length(1, 20, { message: 'El código debe tener entre 1 y 20 caracteres' })
  @Transform(({ value }) => value?.trim())
  codigo: string;

  @IsString({ message: 'El nombre debe ser una cadena de texto' })
  @Length(1, 100, { message: 'El nombre debe tener entre 1 y 100 caracteres' })
  @Transform(({ value }) => value?.trim())
  nombre: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  @Length(0, 200, { message: 'La descripción no puede exceder 200 caracteres' })
  @Transform(({ value }) => value?.trim())
  descripcion?: string;

  @IsOptional()
  @IsString({ message: 'El icono debe ser una cadena de texto' })
  @Length(0, 50, { message: 'El icono no puede exceder 50 caracteres' })
  @Transform(({ value }) => value?.trim())
  icono?: string;

  @IsOptional()
  @IsString({ message: 'La categoría debe ser una cadena de texto' })
  @Length(0, 50, { message: 'La categoría no puede exceder 50 caracteres' })
  @Transform(({ value }) => value?.trim())
  categoria?: string;

  @IsOptional()
  @IsString({ message: 'La subcategoría debe ser una cadena de texto' })
  @Length(0, 100, { message: 'La subcategoría no puede exceder 100 caracteres' })
  @Transform(({ value }) => value?.trim())
  subcategoria?: string;

  @IsOptional()
  @IsString({ message: 'El path debe ser una cadena de texto' })
  @Length(0, 200, { message: 'El path no puede exceder 200 caracteres' })
  @Transform(({ value }) => value?.trim())
  path?: string;

  @IsOptional()
  @IsInt({ message: 'El orden de visualización debe ser un número entero' })
  @Min(1, { message: 'El orden de visualización debe ser mayor a 0' })
  @Max(1000, { message: 'El orden de visualización no puede ser mayor a 1000' })
  orden_visualizacion?: number;

  @IsOptional()
  @IsBoolean({ message: 'activo debe ser un valor booleano' })
  activo?: boolean;
}
