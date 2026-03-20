import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsPositive,
  IsInt,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateDetallePagoDto {
  @IsInt({ message: 'El ID del pago debe ser un número entero' })
  @IsPositive({ message: 'El ID del pago debe ser positivo' })
  @IsNotEmpty({ message: 'El ID del pago es requerido' })
  idPago: number;

  @IsInt({ message: 'El ID del adeudo debe ser un número entero' })
  @IsPositive({ message: 'El ID del adeudo debe ser positivo' })
  @IsNotEmpty({ message: 'El ID del adeudo es requerido' })
  idAdeudo: number;

  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @IsPositive({ message: 'La cantidad debe ser mayor a 0' })
  @IsOptional()
  @Type(() => Number)
  cantidad?: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El monto original debe ser un número con máximo 2 decimales' },
  )
  @IsPositive({ message: 'El monto original debe ser mayor a 0' })
  @Type(() => Number)
  montoOriginal: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El descuento aplicado debe ser un número con máximo 2 decimales' },
  )
  @IsOptional()
  @Type(() => Number)
  descuentoAplicado?: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El recargo aplicado debe ser un número con máximo 2 decimales' },
  )
  @IsOptional()
  @Type(() => Number)
  recargoAplicado?: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El monto final debe ser un número con máximo 2 decimales' },
  )
  @IsPositive({ message: 'El monto final debe ser mayor a 0' })
  @Type(() => Number)
  montoFinal: number;

  @IsInt({ message: 'El ID del valor UMA debe ser un número entero' })
  @IsPositive({ message: 'El ID del valor UMA debe ser positivo' })
  @IsOptional()
  idValorUma?: number;

  @IsString()
  @IsOptional()
  @MaxLength(300, { message: 'La descripción no puede exceder 300 caracteres' })
  descripcion?: string;

  @IsInt({ message: 'El ID del usuario creador debe ser un número entero' })
  @IsPositive({ message: 'El ID del usuario creador debe ser positivo' })
  @IsNotEmpty({ message: 'El ID del usuario creador es requerido' })
  idUsuarioCreacion: number;
}
