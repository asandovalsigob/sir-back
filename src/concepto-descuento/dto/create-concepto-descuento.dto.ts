import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsInt, Min, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateConceptoDescuentoDto {
  @IsNumber()
  @IsNotEmpty()
  idConcepto: number;

  @IsNumber()
  @IsNotEmpty()
  idDescuento: number;

  @IsBoolean()
  @IsOptional()
  aplicaAutomaticamente?: boolean;

  @IsInt()
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  prioridadEspecifica?: number;

  @IsOptional()
  condicionesEspeciales?: any;

  @IsOptional()
  parametrosEspecificos?: any;

  @IsBoolean()
  @IsOptional()
  activo?: boolean;

  @IsNumber()
  @IsNotEmpty()
  idUsuarioConfiguracion: number;

  @IsNumber()
  @IsOptional()
  idUsuarioUltimaActualizacion?: number;
}
