import { IsString, IsNumber, IsOptional, IsBoolean, IsDateString } from 'class-validator';

export class CreateInfraccionDto {
  @IsString()
  folio: string;

  @IsDateString()
  fecha_infraccion: string;

  @IsNumber()
  id_contribuyente: number;

  @IsNumber()
  id_tipo_infraccion: number;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsString()
  @IsOptional()
  ubicacion?: string;

  @IsNumber()
  importe_multa: number;

  @IsBoolean()
  @IsOptional()
  pagado?: boolean;

  @IsDateString()
  @IsOptional()
  fecha_pago?: string;

  @IsString()
  @IsOptional()
  observaciones?: string;
}