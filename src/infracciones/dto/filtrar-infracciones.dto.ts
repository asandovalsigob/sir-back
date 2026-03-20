import { IsString, IsOptional, IsInt, Min } from 'class-validator';

export class FiltrarInfraccionesDto {
  @IsOptional()
  @IsString()
  folio?: string;

  @IsOptional()
  @IsString()
  folioBoleta?: string;

  @IsOptional()
  @IsString()
  placa?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  pageSize?: number;
}
