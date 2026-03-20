import { IsString, IsOptional, IsBoolean, MaxLength, IsInt, IsPositive } from 'class-validator';

export class CreateOficialDto {
  @IsString()
  @MaxLength(20)
  numeroOficial: string;

  @IsString()
  @MaxLength(100)
  nombre: string;

  @IsString()
  @MaxLength(100)
  apellidoPaterno: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  apellidoMaterno?: string;

  @IsOptional()
  @IsInt({ message: 'El ID de usuario debe ser un número entero' })
  @IsPositive({ message: 'El ID de usuario debe ser positivo' })
  idUsuario?: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
