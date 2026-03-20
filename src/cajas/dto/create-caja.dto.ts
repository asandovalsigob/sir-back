import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber } from 'class-validator';

export class CreateCajaDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsOptional()
  ubicacion?: string;

  @IsString()
  @IsOptional()
  tipoVentanilla?: string;

  @IsBoolean()
  @IsOptional()
  activa?: boolean;

  @IsNumber()
  @IsNotEmpty()
  idUsuarioCreacion: number;

  @IsNumber()
  @IsOptional()
  idUsuarioUltimaActualizacion?: number;
}
