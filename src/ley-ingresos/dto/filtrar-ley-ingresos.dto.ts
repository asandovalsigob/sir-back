import { IsOptional, IsInt, IsString, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class FiltrarLeyIngresosDto {
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value))
  @Min(1900)
  anioVigencia?: number;

  @IsOptional()
  @IsString()
  numeroLey?: string;

  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value))
  @Min(1)
  page?: number;

  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value))
  @Min(1)
  pageSize?: number;
}
