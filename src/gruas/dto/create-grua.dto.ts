import { IsString, IsOptional, IsBoolean, MaxLength, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateGruaDto {
  @IsString()
  @MaxLength(20)
  codigo: string;

  @IsString()
  @MaxLength(100)
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  placas?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  operador?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefono?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  capacidadToneladas?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  tarifaServicio?: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
