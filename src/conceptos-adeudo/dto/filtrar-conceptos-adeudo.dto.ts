import { IsOptional, IsString, IsNumber, IsBoolean, IsIn, Min, Max } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class FiltrarConceptosAdeudoDto {
  @IsOptional()
  @IsString({ message: 'El código debe ser una cadena de texto' })
  codigo?: string;

  @IsOptional()
  @IsString({ message: 'El nombre debe ser una cadena de texto' })
  nombre?: string;

  @IsOptional()
  @IsString({ message: 'El ID del tipo de adeudo debe ser una cadena de texto' })
  idTipoAdeudo?: string;

  @IsOptional()
  @IsString({ message: 'El ID de la ley de ingresos debe ser una cadena de texto' })
  idLeyIngresos?: string;

  @IsOptional()
  @IsNumber({}, { message: 'El período de vigencia debe ser un número' })
  @Type(() => Number)
  @Min(2020, { message: 'El período de vigencia no puede ser menor a 2020' })
  @Max(2050, { message: 'El período de vigencia no puede ser mayor a 2050' })
  periodoVigencia?: number;

  @IsOptional()
  @IsString({ message: 'El tipo de cálculo debe ser una cadena de texto' })
  @IsIn(['uma', 'fijo', 'porcentaje', 'unidad'], { 
    message: 'El tipo de cálculo debe ser: uma, fijo, porcentaje o unidad' 
  })
  tipoCalculo?: string;

  @IsOptional()
  @IsString({ message: 'El ID del fundamento legal debe ser una cadena de texto' })
  idFundamentoLegal?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  @IsBoolean({ message: 'Vigente debe ser un valor booleano' })
  vigente?: boolean;

  @IsOptional()
  @IsNumber({}, { message: 'Monto mínimo debe ser un número' })
  @Type(() => Number)
  @Min(0, { message: 'Monto mínimo no puede ser negativo' })
  montoMinimo?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Monto máximo debe ser un número' })
  @Type(() => Number)
  @Min(0, { message: 'Monto máximo no puede ser negativo' })
  montoMaximo?: number;

  @IsOptional()
  @IsNumber({}, { message: 'UMA mínimo debe ser un número' })
  @Type(() => Number)
  @Min(0, { message: 'UMA mínimo no puede ser negativo' })
  umaMinimo?: number;

  @IsOptional()
  @IsNumber({}, { message: 'UMA máximo debe ser un número' })
  @Type(() => Number)
  @Min(0, { message: 'UMA máximo no puede ser negativo' })
  umaMaximo?: number;

  @IsOptional()
  @IsString({ message: 'La unidad de medida debe ser una cadena de texto' })
  unidadMedida?: string;
}
