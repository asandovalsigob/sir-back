import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsInt, Min, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTipoAdeudoDescuentoDto {
  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  idTipoAdeudo: number;

  @IsInt()
  @IsPositive()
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

  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  idUsuarioConfiguracion: number;

  @IsInt()
  @IsPositive()
  @IsOptional()
  idUsuarioUltimaActualizacion?: number;
}
