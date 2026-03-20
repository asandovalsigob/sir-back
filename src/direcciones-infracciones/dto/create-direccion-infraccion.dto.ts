import { IsNotEmpty, IsOptional, IsString, IsNumber, MaxLength, Min, Max, MinLength, IsInt, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateDireccionInfraccionDto {
  @IsOptional()
  @IsString({ message: 'La calle debe ser una cadena de texto' })
  @MaxLength(200, { message: 'La calle no puede exceder 200 caracteres' })
  calle?: string;

  @IsOptional()
  @IsString({ message: 'El número exterior debe ser una cadena de texto' })
  @MaxLength(20, { message: 'El número exterior no puede exceder 20 caracteres' })
  numeroExterior?: string;

  @IsOptional()
  @IsString({ message: 'La colonia debe ser una cadena de texto' })
  @MaxLength(100, { message: 'La colonia no puede exceder 100 caracteres' })
  colonia?: string;

  @IsOptional()
  @IsString({ message: 'El municipio debe ser una cadena de texto' })
  @MaxLength(100, { message: 'El municipio no puede exceder 100 caracteres' })
  municipio?: string;

  @IsOptional()
  @IsString({ message: 'El estado debe ser una cadena de texto' })
  @MaxLength(100, { message: 'El estado no puede exceder 100 caracteres' })
  estado?: string;

  @IsOptional()
  @IsString({ message: 'El código postal debe ser una cadena de texto' })
  @MaxLength(10, { message: 'El código postal no puede exceder 10 caracteres' })
  codigoPostal?: string;

  @IsOptional()
  @IsString({ message: 'Entre calle 1 debe ser una cadena de texto' })
  @MaxLength(200, { message: 'Entre calle 1 no puede exceder 200 caracteres' })
  entreCalle1?: string;

  @IsOptional()
  @IsString({ message: 'Entre calle 2 debe ser una cadena de texto' })
  @MaxLength(200, { message: 'Entre calle 2 no puede exceder 200 caracteres' })
  entreCalle2?: string;

  @IsOptional()
  @IsString({ message: 'Las referencias deben ser una cadena de texto' })
  referencias?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 8 }, { message: 'La latitud debe ser un número decimal válido' })
  @Min(-90, { message: 'La latitud debe estar entre -90 y 90 grados' })
  @Max(90, { message: 'La latitud debe estar entre -90 y 90 grados' })
  @Type(() => Number)
  latitud?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 8 }, { message: 'La longitud debe ser un número decimal válido' })
  @Min(-180, { message: 'La longitud debe estar entre -180 y 180 grados' })
  @Max(180, { message: 'La longitud debe estar entre -180 y 180 grados' })
  @Type(() => Number)
  longitud?: number;

  @IsOptional()
  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  @IsPositive({ message: 'El ID del usuario debe ser positivo' })
  idUsuarioCreacion: number;
}
