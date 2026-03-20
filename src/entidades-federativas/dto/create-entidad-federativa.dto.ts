import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';

export class CreateEntidadFederativaDto {
  @IsString()
  @MaxLength(5)
  codigo: string;

  @IsString()
  @MaxLength(100)
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  abreviacion?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsString()
  idUsuarioCreacion: string;
}
