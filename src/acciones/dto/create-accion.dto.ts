import { IsString, IsOptional, IsBoolean, IsInt, Length, Min, Max, IsPositive } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateAccionDto {
  @IsInt({ message: 'El ID del módulo debe ser un número entero' })
  @IsPositive({ message: 'El ID del módulo debe ser positivo' })
  id_modulo: number;

  @IsString({ message: 'El código debe ser una cadena de texto' })
  @Length(1, 100, { message: 'El código debe tener entre 1 y 100 caracteres' })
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
  @IsBoolean({ message: 'requiere_autorizacion debe ser un valor booleano' })
  requiere_autorizacion?: boolean;

  @IsOptional()
  @IsString({ message: 'El nivel de criticidad debe ser una cadena de texto' })
  @Length(0, 20, { message: 'El nivel de criticidad no puede exceder 20 caracteres' })
  nivel_criticidad?: string;

  @IsOptional()
  @IsInt({ message: 'El orden de visualización debe ser un número entero' })
  @Min(1, { message: 'El orden de visualización debe ser mayor a 0' })
  @Max(1000, { message: 'El orden de visualización no puede ser mayor a 1000' })
  orden_visualizacion?: number;

  @IsOptional()
  @IsBoolean({ message: 'activo debe ser un valor booleano' })
  activo?: boolean;
}
