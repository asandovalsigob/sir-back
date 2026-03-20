import { IsString, IsNotEmpty, IsBoolean, IsOptional, Length } from 'class-validator';

export class CreateEstadoDto {
  @IsString({ message: 'El nombre del estado debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El nombre del estado es requerido' })
  @Length(1, 100, { message: 'El nombre del estado debe tener entre 1 y 100 caracteres' })
  nombreEstado: string;

  @IsString({ message: 'La clave del estado debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La clave del estado es requerida' })
  @Length(1, 5, { message: 'La clave del estado debe tener entre 1 y 5 caracteres' })
  claveEstado: string;

  @IsOptional()
  @IsString({ message: 'La abreviatura debe ser una cadena de texto' })
  @Length(1, 10, { message: 'La abreviatura debe tener entre 1 y 10 caracteres' })
  abreviatura?: string;

  @IsOptional()
  @IsBoolean({ message: 'El campo activo debe ser un valor booleano' })
  activo?: boolean = true;
}
