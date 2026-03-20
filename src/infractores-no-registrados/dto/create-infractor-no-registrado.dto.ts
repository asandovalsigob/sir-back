import { IsString, IsOptional, IsEmail, MaxLength, IsNotEmpty, IsInt, IsPositive, IsDateString, IsEnum } from 'class-validator';
import { TipoIdentificacionInfractor } from 'src/common/enums/tipo-identificacion-infractor.enum';

export class CreateInfractorNoRegistradoDto {
  @IsNotEmpty({ message: 'El nombre completo es requerido' })
  @IsString({ message: 'El nombre completo debe ser una cadena de texto' })
  @MaxLength(300, { message: 'El nombre completo no puede exceder 300 caracteres' })
  nombreCompleto: string;

  @IsOptional()
  @IsString({ message: 'El teléfono debe ser una cadena de texto' })
  @MaxLength(20, { message: 'El teléfono no puede exceder 20 caracteres' })
  telefono?: string;

  @IsOptional()
  @IsEmail({}, { message: 'El correo debe tener un formato válido' })
  @MaxLength(100, { message: 'El correo no puede exceder 100 caracteres' })
  correo?: string;

  @IsOptional()
  @IsEnum(TipoIdentificacionInfractor, {
    message: 'El tipo de identificación debe ser: licencia, ine o pasaporte'
  })
  tipoIdentificacion?: TipoIdentificacionInfractor;

  @IsOptional()
  @IsString({ message: 'El número de identificación debe ser una cadena de texto' })
  @MaxLength(50, { message: 'El número de identificación no puede exceder 50 caracteres' })
  numeroIdentificacion?: string;

  @IsOptional()
  @IsInt({ message: 'El ID de clasificación de licencia debe ser un número entero' })
  @IsPositive({ message: 'El ID de clasificación de licencia debe ser un número positivo' })
  idClasificacionLicencia?: number;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha de expiración de licencia debe ser una fecha válida' })
  fechaExpiracionLicencia?: string;

  @IsNotEmpty({ message: 'El ID del usuario de creación es requerido' })
  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  @IsPositive({ message: 'El ID del usuario debe ser un número positivo' })
  idUsuarioCreacion: number;
}

