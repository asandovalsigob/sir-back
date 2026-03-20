// dto/registro-ingreso.dto.ts
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  IsArray,
  ValidateNested,
  Min,
  IsIn,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

class ConceptoIngreso {
  @IsNotEmpty()
  @IsString()
  descripcion: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  importe: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  cuenta: number;
}

export class RegistroIngresoDto {
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  id_padron: number;

  @IsNotEmpty()
  @IsString()
  folio: string;

  @IsNotEmpty()
  @IsString()
  nombre: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  monto_total: number;

  @IsNotEmpty()
  @IsString()
  @IsIn(['01', '02', '03', '04', '05', '06', '08', '28', '29', '99'])
  metodo_pago: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  tipo_caja: number;

  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ConceptoIngreso)
  conceptos: ConceptoIngreso[];
}