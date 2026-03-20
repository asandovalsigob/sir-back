import { IsString, IsNotEmpty, IsBoolean, IsOptional, Length, IsInt, IsPositive } from 'class-validator';

export class CreateTipoVehiculoDto {
  @IsString({ message: 'El nombre debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El nombre es requerido' })
  @Length(1, 100, { message: 'El nombre debe tener entre 1 y 100 caracteres' })
  nombre: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  descripcion?: string;

  @IsOptional()
  @IsBoolean({ message: 'El campo requiere licencia especial debe ser un valor booleano' })
  requiereLicenciaEspecial?: boolean = false;

  @IsOptional()
  @IsBoolean({ message: 'El campo activo debe ser un valor booleano' })
  activo?: boolean = true;

  @IsInt({ message: 'El ID de usuario creación debe ser un número entero' })
  @IsPositive({ message: 'El ID de usuario creación debe ser positivo' })
  idUsuarioCreacion: number;

  @IsOptional()
  @IsInt({ message: 'El ID de usuario última actualización debe ser un número entero' })
  @IsPositive({ message: 'El ID de usuario última actualización debe ser positivo' })
  idUsuarioUltimaActualizacion?: number;
}
