import { IsOptional, IsString, IsInt, Min, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class FiltrarTipoAdeudoDescuentoDto {
  @IsOptional()
  @IsString()
  idTipoAdeudo?: string;

  @IsOptional()
  @IsString()
  idDescuento?: string;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  aplicaAutomaticamente?: boolean;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  activo?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize?: number;
}
