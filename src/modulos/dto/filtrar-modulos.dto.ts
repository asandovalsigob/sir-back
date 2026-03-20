import { IsOptional, IsString, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';

export class FiltrarModulosDto {
  @IsOptional()
  @IsString({ message: 'La categoría debe ser una cadena de texto' })
  @Transform(({ value }) => value?.trim())
  categoria?: string;

  @IsOptional()
  @IsString({ message: 'La subcategoría debe ser una cadena de texto' })
  @Transform(({ value }) => value?.trim())
  subcategoria?: string;

  @IsOptional()
  @IsBoolean({ message: 'activo debe ser un valor booleano' })
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  activo?: boolean;

  @IsOptional()
  @IsString({ message: 'El texto de búsqueda debe ser una cadena' })
  @Transform(({ value }) => value?.trim())
  buscar?: string;
}
