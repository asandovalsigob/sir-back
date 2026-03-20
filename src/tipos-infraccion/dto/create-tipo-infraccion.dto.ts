import { IsString, IsOptional, IsBoolean, IsNotEmpty, MaxLength, IsInt, IsPositive } from 'class-validator';

export class CreateTipoInfraccionDto {
  @IsNotEmpty({ message: 'El código es requerido' })
  @IsString({ message: 'El código debe ser una cadena de texto' })
  @MaxLength(20, { message: 'El código no puede exceder 20 caracteres' })
  codigo: string;

  @IsNotEmpty({ message: 'El nombre es requerido' })
  @IsString({ message: 'El nombre debe ser una cadena de texto' })
  @MaxLength(100, { message: 'El nombre no puede exceder 100 caracteres' })
  nombre: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  descripcion?: string;

  @IsNotEmpty({ message: 'El campo requiere vehículo es requerido' })
  @IsBoolean({ message: 'Requiere vehículo debe ser verdadero o falso' })
  requiereVehiculo: boolean;

  @IsOptional()
  @IsBoolean({ message: 'El campo activo debe ser verdadero o falso' })
  activo?: boolean;

  @IsNotEmpty({ message: 'El ID del usuario de creación es requerido' })
  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  @IsPositive({ message: 'El ID del usuario debe ser un número positivo' })
  idUsuarioCreacion: number;
}