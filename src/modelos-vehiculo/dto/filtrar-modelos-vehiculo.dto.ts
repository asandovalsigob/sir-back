import { IsOptional, IsString, IsBoolean, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class FiltrarModelosVehiculoDto {
  @IsOptional()
  @IsString()
  @MaxLength(26)
  idSubmarca?: string;

  @IsOptional()
  @IsString()
  @MaxLength(26)
  idMarca?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  codigo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  activo?: boolean;
}
