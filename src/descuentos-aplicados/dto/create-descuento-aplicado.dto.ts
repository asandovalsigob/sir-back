import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsPositive,
  IsBoolean,
  IsObject,
  IsEnum,
  MaxLength,
  Max,
  Min,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateDescuentoAplicadoDto {
  @IsInt({ message: 'El ID del adeudo debe ser un número entero' })
  @IsPositive({ message: 'El ID del adeudo debe ser positivo' })
  @IsNotEmpty({ message: 'El ID del adeudo es requerido' })
  idAdeudo: number;

  @IsInt({ message: 'El ID del descuento debe ser un número entero' })
  @IsPositive({ message: 'El ID del descuento debe ser positivo' })
  @IsNotEmpty({ message: 'El ID del descuento es requerido' })
  idDescuento: number;

  @IsInt({ message: 'El ID del pago debe ser un número entero' })
  @IsPositive({ message: 'El ID del pago debe ser positivo' })
  @IsOptional()
  idPago?: number;

  @IsString()
  @IsNotEmpty({ message: 'El nombre del descuento es requerido' })
  @MaxLength(100, { message: 'El nombre del descuento no puede exceder 100 caracteres' })
  nombreDescuento: string;

  @IsString()
  @IsNotEmpty({ message: 'El tipo de descuento es requerido' })
  @IsEnum(['pronto_pago', 'descuento_especial', 'descuento_autoridad', 'descuento_social', 'otro'], {
    message: 'El tipo de descuento debe ser: pronto_pago, descuento_especial, descuento_autoridad, descuento_social u otro',
  })
  @MaxLength(30, { message: 'El tipo de descuento no puede exceder 30 caracteres' })
  tipoDescuento: string;

  @IsString()
  @IsNotEmpty({ message: 'El tipo de cálculo es requerido' })
  @IsEnum(['porcentaje', 'monto_fijo', 'combinado'], {
    message: 'El tipo de cálculo debe ser: porcentaje, monto_fijo o combinado',
  })
  @MaxLength(20, { message: 'El tipo de cálculo no puede exceder 20 caracteres' })
  tipoCalculo: string;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El valor de configuración debe ser un número con máximo 2 decimales' },
  )
  @IsPositive({ message: 'El valor de configuración debe ser mayor a 0' })
  @Type(() => Number)
  valorConfiguracion: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El monto base debe ser un número con máximo 2 decimales' },
  )
  @IsPositive({ message: 'El monto base debe ser mayor a 0' })
  @Type(() => Number)
  montoBaseParaDescuento: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El porcentaje aplicado debe ser un número con máximo 2 decimales' },
  )
  @IsOptional()
  @Min(0, { message: 'El porcentaje aplicado no puede ser negativo' })
  @Max(100, { message: 'El porcentaje aplicado no puede exceder 100' })
  @Type(() => Number)
  porcentajeAplicado?: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El monto fijo aplicado debe ser un número con máximo 2 decimales' },
  )
  @IsOptional()
  @Type(() => Number)
  montoFijoAplicado?: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El monto final del descuento debe ser un número con máximo 2 decimales' },
  )
  @IsPositive({ message: 'El monto final del descuento debe ser mayor a 0' })
  @Type(() => Number)
  montoDescuentoFinal: number;

  @IsBoolean({ message: 'El campo aplicado automáticamente debe ser booleano' })
  @IsOptional()
  aplicadoAutomaticamente?: boolean;

  @IsBoolean({ message: 'El campo requirió autorización debe ser booleano' })
  @IsOptional()
  requirioAutorizacion?: boolean;

  @IsInt({ message: 'El ID del usuario autorizador debe ser un número entero' })
  @IsPositive({ message: 'El ID del usuario autorizador debe ser positivo' })
  @IsOptional()
  idUsuarioAutorizo?: number;

  @IsString()
  @IsOptional()
  motivoAplicacion?: string;

  @IsString()
  @IsOptional()
  documentacionSoporte?: string;

  @IsObject({ message: 'Las validaciones requeridas deben ser un objeto JSON válido' })
  @IsOptional()
  validacionesRequeridas?: Record<string, any>;

  @IsObject({ message: 'Las validaciones completadas deben ser un objeto JSON válido' })
  @IsOptional()
  validacionesCompletadas?: Record<string, any>;

  @IsInt({ message: 'El ID del usuario que aplica debe ser un número entero' })
  @IsPositive({ message: 'El ID del usuario que aplica debe ser positivo' })
  @IsNotEmpty({ message: 'El ID del usuario que aplica es requerido' })
  idUsuarioAplicacion: number;
}
