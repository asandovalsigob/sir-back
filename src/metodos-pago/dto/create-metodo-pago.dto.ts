import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsInt, IsPositive } from 'class-validator';

export class CreateMetodoPagoDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsBoolean()
  @IsOptional()
  requiereValidacion?: boolean;

  @IsBoolean()
  @IsOptional()
  requiereReferencia?: boolean;

  @IsString()
  @IsOptional()
  procesamiento?: string;

  @IsBoolean()
  @IsOptional()
  activo?: boolean;

  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  idUsuarioCreacion: number;

  @IsInt()
  @IsPositive()
  @IsOptional()
  idUsuarioUltimaActualizacion?: number;
}
