import {
  IsString,
  IsOptional,
  IsNumber,
  IsPositive,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class FiltrarDetallePagoDto {
  @IsString()
  @IsOptional()
  @MaxLength(26)
  idPago?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idAdeudo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idValorUma?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idUsuarioCreacion?: string;

  @IsNumber({}, { message: 'El número de página debe ser un número entero' })
  @IsPositive({ message: 'El número de página debe ser mayor a 0' })
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @IsNumber({}, { message: 'El tamaño de página debe ser un número entero' })
  @IsPositive({ message: 'El tamaño de página debe ser mayor a 0' })
  @IsOptional()
  @Type(() => Number)
  pageSize?: number;
}
