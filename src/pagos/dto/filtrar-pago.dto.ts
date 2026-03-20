import {
  IsString,
  IsOptional,
  IsNumber,
  IsPositive,
  IsEnum,
  IsDateString,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class FiltrarPagoDto {
  @IsString()
  @IsOptional()
  folioPago?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idMetodoPago?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idCaja?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idTerminal?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idContribuyente?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idTipoAdeudo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idUsuarioCajero?: string;

  @IsString()
  @IsOptional()
  @IsEnum(['procesado', 'pendiente', 'cancelado', 'reembolsado'], {
    message: 'El estado del pago debe ser: procesado, pendiente, cancelado o reembolsado',
  })
  estadoPago?: string;

  @IsDateString({}, { message: 'La fecha inicial debe ser una fecha válida' })
  @IsOptional()
  fechaInicio?: string;

  @IsDateString({}, { message: 'La fecha final debe ser una fecha válida' })
  @IsOptional()
  fechaFin?: string;

  @IsString()
  @IsOptional()
  referenciaPago?: string;

  @IsString()
  @IsOptional()
  claveCobro?: string;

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
