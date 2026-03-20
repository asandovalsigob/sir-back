import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsPositive,
  IsObject,
  MaxLength,
  IsEnum,
  IsDateString,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePagoDto {
  @IsString()
  @IsNotEmpty({ message: 'El folio de pago es requerido' })
  @MaxLength(50, { message: 'El folio de pago no puede exceder 50 caracteres' })
  folioPago: string;

  @IsInt({ message: 'El ID del método de pago debe ser un número entero' })
  @IsPositive({ message: 'El ID del método de pago debe ser positivo' })
  @IsNotEmpty({ message: 'El ID del método de pago es requerido' })
  idMetodoPago: number;

  @IsInt({ message: 'El ID de la caja debe ser un número entero' })
  @IsPositive({ message: 'El ID de la caja debe ser positivo' })
  @IsNotEmpty({ message: 'El ID de la caja es requerido' })
  idCaja: number;

  @IsInt({ message: 'El ID de la terminal debe ser un número entero' })
  @IsPositive({ message: 'El ID de la terminal debe ser positivo' })
  @IsOptional()
  idTerminal?: number;

  @IsInt({ message: 'El ID del contribuyente debe ser un número entero' })
  @IsPositive({ message: 'El ID del contribuyente debe ser positivo' })
  @IsNotEmpty({ message: 'El ID del contribuyente es requerido' })
  idContribuyente: number;

  @IsInt({ message: 'El ID del tipo de adeudo debe ser un número entero' })
  @IsPositive({ message: 'El ID del tipo de adeudo debe ser positivo' })
  @IsOptional()
  idTipoAdeudo?: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El subtotal debe ser un número con máximo 2 decimales' },
  )
  @IsPositive({ message: 'El subtotal debe ser mayor a 0' })
  @Type(() => Number)
  subtotal: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Los descuentos deben ser un número con máximo 2 decimales' },
  )
  @IsOptional()
  @Type(() => Number)
  descuentos?: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Los recargos deben ser un número con máximo 2 decimales' },
  )
  @IsOptional()
  @Type(() => Number)
  recargos?: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El total debe ser un número con máximo 2 decimales' },
  )
  @IsPositive({ message: 'El total debe ser mayor a 0' })
  @Type(() => Number)
  total: number;

  @IsDateString({}, { message: 'La fecha de pago debe ser una fecha válida' })
  @IsOptional()
  fechaPago?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'La referencia de pago no puede exceder 100 caracteres' })
  referenciaPago?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'La clave de cobro no puede exceder 100 caracteres' })
  claveCobro?: string;

  @IsObject({ message: 'El detalle de respuesta de pago debe ser un objeto JSON válido' })
  @IsOptional()
  detalleRespuestaPago?: Record<string, any>;

  @IsString()
  @IsOptional()
  observaciones?: string;

  @IsInt({ message: 'El ID del usuario cajero debe ser un número entero' })
  @IsPositive({ message: 'El ID del usuario cajero debe ser positivo' })
  @IsNotEmpty({ message: 'El ID del usuario cajero es requerido' })
  idUsuarioCajero: number;

  @IsString()
  @IsOptional()
  @IsEnum(['procesado', 'pendiente', 'cancelado', 'reembolsado'], {
    message: 'El estado del pago debe ser: procesado, pendiente, cancelado o reembolsado',
  })
  estadoPago?: string;
}
