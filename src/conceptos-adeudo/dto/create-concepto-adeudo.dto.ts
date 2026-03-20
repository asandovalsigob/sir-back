import { IsNotEmpty, IsString, IsOptional, IsNumber, IsBoolean, IsDecimal, Min, Max, Length, IsIn, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateConceptoAdeudoDto {
  @IsNotEmpty({ message: 'El ID del tipo de adeudo es requerido' })
  @IsNumber({}, { message: 'El ID del tipo de adeudo debe ser un número' })
  idTipoAdeudo: number;

  @IsNotEmpty({ message: 'El ID de la ley de ingresos es requerido' })
  @IsNumber({}, { message: 'El ID de la ley de ingresos debe ser un número' })
  idLeyIngresos: number;

  @IsNotEmpty({ message: 'El ID del artículo de ley es requerido' })
  @IsNumber({}, { message: 'El ID del artículo de ley debe ser un número' })
  idArticuloLey: number;

  @IsNotEmpty({ message: 'El nombre es requerido' })
  @IsString({ message: 'El nombre debe ser una cadena de texto' })
  @Length(1, 200, { message: 'El nombre debe tener entre 1 y 200 caracteres' })
  nombre: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  descripcion?: string;

  @IsNotEmpty({ message: 'El período de vigencia es requerido' })
  @IsNumber({}, { message: 'El período de vigencia debe ser un número' })
  @Min(2020, { message: 'El período de vigencia no puede ser menor a 2020' })
  @Max(2050, { message: 'El período de vigencia no puede ser mayor a 2050' })
  periodoVigencia: number;

  @IsNotEmpty({ message: 'El tipo de cálculo es requerido' })
  @IsString({ message: 'El tipo de cálculo debe ser una cadena de texto' })
  @IsIn(['uma', 'fijo', 'porcentaje', 'unidad'], { 
    message: 'El tipo de cálculo debe ser: uma, fijo, porcentaje o unidad' 
  })
  tipoCalculo: string;

  @IsOptional()
  @IsNumber({}, { message: 'El ID del valor UMA debe ser un número' })
  idValorUma?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'UMA mínimo debe tener máximo 2 decimales' })
  @Min(0, { message: 'UMA mínimo no puede ser negativo' })
  umaMinimo?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'UMA máximo debe tener máximo 2 decimales' })
  @Min(0, { message: 'UMA máximo no puede ser negativo' })
  umaMaximo?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Monto fijo debe tener máximo 2 decimales' })
  @Min(0, { message: 'Monto fijo no puede ser negativo' })
  montoFijo?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 }, { message: 'Porcentaje debe tener máximo 4 decimales' })
  @Min(0, { message: 'Porcentaje no puede ser negativo' })
  @Max(100, { message: 'Porcentaje no puede ser mayor a 100' })
  porcentaje?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Monto mínimo debe tener máximo 2 decimales' })
  @Min(0, { message: 'Monto mínimo no puede ser negativo' })
  montoMinimo?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Monto máximo debe tener máximo 2 decimales' })
  @Min(0, { message: 'Monto máximo no puede ser negativo' })
  montoMaximo?: number;

  @IsOptional()
  @IsString({ message: 'La unidad de medida debe ser una cadena de texto' })
  @Length(1, 50, { message: 'La unidad de medida debe tener entre 1 y 50 caracteres' })
  unidadMedida?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 }, { message: 'Tarifa por unidad debe tener máximo 4 decimales' })
  @Min(0, { message: 'Tarifa por unidad no puede ser negativa' })
  tarifaPorUnidad?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Días de prescripción debe ser un número' })
  @Min(1, { message: 'Días de prescripción debe ser mayor a 0' })
  @Max(9999, { message: 'Días de prescripción no puede ser mayor a 9999' })
  diasPrescripcion?: number = 365;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Porcentaje de recargos debe tener máximo 2 decimales' })
  @Min(0, { message: 'Porcentaje de recargos no puede ser negativo' })
  @Max(100, { message: 'Porcentaje de recargos no puede ser mayor a 100' })
  porcentajeRecargos?: number = 2;

  @IsNotEmpty({ message: 'El ID del fundamento legal es requerido' })
  @IsNumber({}, { message: 'El ID del fundamento legal debe ser un número' })
  idFundamentoLegal: number;

  @IsOptional()
  @IsBoolean({ message: 'Vigente debe ser un valor booleano' })
  vigente?: boolean = true;

  @IsOptional()
  @IsBoolean({ message: 'es_capturable debe ser un valor booleano' })
  es_capturable?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'aplica_uma_min debe ser un valor booleano' })
  aplica_uma_min?: boolean;
}
