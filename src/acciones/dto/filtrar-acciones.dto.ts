import { IsOptional, IsString, IsBoolean, IsIn, IsInt, IsPositive } from 'class-validator';
import { Transform } from 'class-transformer';

export class FiltrarAccionesDto {
  @IsOptional()
  @IsInt({ message: 'El ID del módulo debe ser un número entero' })
  @IsPositive({ message: 'El ID del módulo debe ser positivo' })
  id_modulo?: number;

  @IsOptional()
  @IsString({ message: 'La categoría debe ser una cadena de texto' })
  @Transform(({ value }) => value?.trim())
  categoria?: string;

  @IsOptional()
  @IsString({ message: 'El nivel de criticidad debe ser una cadena de texto' })
  @IsIn(['bajo', 'medio', 'alto', 'critico'], { 
    message: 'El nivel de criticidad debe ser: bajo, medio, alto o critico' 
  })
  nivel_criticidad?: string;

  @IsOptional()
  @IsBoolean({ message: 'requiere_autorizacion debe ser un valor booleano' })
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  requiere_autorizacion?: boolean;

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

export class ActualizarOrdenAccionesDto {
  acciones: Array<{
    id_modulo_accion: number;
    orden_visualizacion: number;
  }>;
}
