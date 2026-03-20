import { IsString, IsNotEmpty, IsOptional, IsNumber, IsInt, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateRetiroDto {
  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  idInfraccion: number;

  @IsString()
  @IsNotEmpty()
  folioRetiro: string;

  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  idFundamentoLegal: number;

  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  idObjetoRetiro: number;

  @Type(() => Date)
  @IsNotEmpty()
  fechaRetiro: Date;

  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  idOficialRetiro: number;

  @IsInt()
  @IsPositive()
  @IsOptional()
  idYarda?: number;

  @IsInt()
  @IsPositive()
  @IsOptional()
  idGrua?: number;

  @Type(() => Date)
  @IsOptional()
  fechaIngresoYarda?: Date;

  @IsString()
  @IsOptional()
  numeroGuiaGrua?: string;

  @IsString()
  @IsNotEmpty()
  inventarioBienes: string;

  @IsString()
  @IsOptional()
  estadoBienes?: string;

  @IsString()
  @IsOptional()
  observacionesRetiro?: string;

  @IsString()
  @IsOptional()
  nombreResponsableVehiculo?: string;

  @IsString()
  @IsOptional()
  firmaResponsable?: string;

  @IsString()
  @IsOptional()
  nombreTestigo1?: string;

  @IsString()
  @IsOptional()
  firmaTestigo1?: string;

  @IsString()
  @IsOptional()
  nombreTestigo2?: string;

  @IsString()
  @IsOptional()
  firmaTestigo2?: string;

  @IsString()
  @IsOptional()
  estadoRetiro?: string;

  @Type(() => Date)
  @IsOptional()
  fechaLiberacion?: Date;

  @IsNumber()
  @IsOptional()
  montoLiberacion?: number;

  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  idUsuarioCreacion: number;

  @IsInt()
  @IsPositive()
  @IsOptional()
  idUsuarioUltimaActualizacion?: number;
}
