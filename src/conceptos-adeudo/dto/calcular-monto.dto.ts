import { IsArray, IsDate, IsInt, IsOptional, ValidateNested, IsNumber } from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * DTO para un concepto individual en el cálculo
 */
export class ConceptoCalculoDto {
  @Type(() => Number)
  @IsInt()
  idConcepto: number;

  @Type(() => Date)
  @IsDate()
  fechaInfraccion: Date;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  descuentosAplicar?: number[]; // IDs de descuentos manuales
}

/**
 * DTO de entrada para calcular montos
 */
export class CalcularMontoInputDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConceptoCalculoDto)
  conceptos: ConceptoCalculoDto[];
}

/**
 * Detalle de un descuento aplicado
 */
export class DescuentoAplicadoDetalleDto {
  idDescuento: number;
  codigo: string;
  nombre: string;
  tipoCalculo: string; // 'porcentaje', 'monto_fijo', 'uma_fija'
  valor: number;
  porcentajeAplicado?: number;
  montoDescontado: number;
  aplicadoAutomaticamente: boolean;
  prioridad: number;
}

/**
 * Detalle de un concepto calculado
 */
export class ConceptoCalculadoDto {
  idConcepto: number;
  codigo: string;
  nombre: string;
  umaMinimo: number;
  umaMaximo: number;
  valorUmaDiario: number;
  montoBaseMinimo: number; // umaMinimo * valorUMA
  montoBaseMaximo: number; // umaMaximo * valorUMA
  descuentosAplicados: DescuentoAplicadoDetalleDto[];
  totalDescuentoMinimo: number;
  totalDescuentoMaximo: number;
  montoFinalMinimo: number;
  montoFinalMaximo: number;
  errores?: string[]; // Errores específicos de este concepto
  advertencias?: string[]; // Advertencias no críticas
}

/**
 * DTO de salida con el resultado del cálculo
 */
export class CalcularMontoOutputDto {
  success: boolean;
  message: string;
  
  // Totales generales
  totalUmaMinimo: number;
  totalUmaMaximo: number;
  totalMontoBaseMinimo: number;
  totalMontoBaseMaximo: number;
  descuentoUmaMinimo: number;
  descuentoUmaMaximo: number;
  totalConDescuentoMinimo: number;
  totalConDescuentoMaximo: number;
  
  // Detalle por concepto
  detalleConceptos: ConceptoCalculadoDto[];
  
  // Información adicional
  valorUmaUtilizado: number;
  anioUmaUtilizado: number;
  fechaCalculo: Date;
  
  // Errores y advertencias generales
  erroresGenerales?: string[];
  advertenciasGenerales?: string[];
}
