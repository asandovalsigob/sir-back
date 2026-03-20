import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber, IsInt, Min, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateDescuentoDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsString()
  @IsNotEmpty()
  tipoDescuento: string;

  @IsString()
  @IsNotEmpty()
  tipoCalculo: string;

  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  valor: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  valorMaximo?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  valorMinimo?: number;

  @IsBoolean()
  @IsOptional()
  requiereValidacion?: boolean;

  @IsBoolean()
  @IsOptional()
  requiereDocumentacion?: boolean;

  @IsBoolean()
  @IsOptional()
  requiereAutorizacion?: boolean;

  @IsString()
  @IsOptional()
  nivelAutorizacionRequerido?: string;

  @Type(() => Date)
  @IsOptional()
  fechaInicioVigencia?: Date;

  @Type(() => Date)
  @IsOptional()
  fechaFinVigencia?: Date;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  diasAplicacion?: number;

  @IsBoolean()
  @IsOptional()
  aplicableAutomaticamente?: boolean;

  @IsBoolean()
  @IsOptional()
  aplicableManualmente?: boolean;

  @IsBoolean()
  @IsOptional()
  acumulableConOtros?: boolean;

  @IsInt()
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  prioridadAplicacion?: number;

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
