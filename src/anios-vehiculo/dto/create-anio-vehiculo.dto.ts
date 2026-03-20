import { IsNumber, IsOptional, IsBoolean, Min, Max } from 'class-validator';

export class CreateAnioVehiculoDto {
  @IsNumber()
  @Min(1900)
  @Max(new Date().getFullYear() + 1)
  anio: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
