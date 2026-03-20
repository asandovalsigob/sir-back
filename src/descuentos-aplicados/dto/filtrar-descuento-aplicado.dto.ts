import {
  IsString,
  IsOptional,
  IsNumber,
  IsPositive,
  IsBoolean,
  IsDateString,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class FiltrarDescuentoAplicadoDto {
  @IsString()
  @IsOptional()
  @MaxLength(26)
  idAdeudo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idDescuento?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idPago?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idUsuarioAplicacion?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26)
  idUsuarioAutorizo?: string;

  @IsBoolean({ message: 'El campo aplicado automáticamente debe ser booleano' })
  @IsOptional()
  @Type(() => Boolean)
  aplicadoAutomaticamente?: boolean;

  @IsBoolean({ message: 'El campo requirió autorización debe ser booleano' })
  @IsOptional()
  @Type(() => Boolean)
  requirioAutorizacion?: boolean;

  @IsDateString({}, { message: 'La fecha inicial debe ser una fecha válida' })
  @IsOptional()
  fechaInicio?: string;

  @IsDateString({}, { message: 'La fecha final debe ser una fecha válida' })
  @IsOptional()
  fechaFin?: string;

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
