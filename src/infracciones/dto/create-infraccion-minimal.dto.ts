import { IsString, IsNumber, IsOptional, IsBoolean, IsDateString, IsInt, IsPositive } from 'class-validator';

export class CreateInfraccionMinimalDto {
  @IsString()
  @IsOptional()
  folio?: string;

  @IsDateString()
  @IsOptional()
  fecha_infraccion?: string;

  @IsInt({ message: 'id_contribuyente debe ser un número entero' })
  @IsPositive({ message: 'id_contribuyente debe ser positivo' })
  @IsOptional()
  id_contribuyente?: number;

  @IsInt({ message: 'id_tipo_infraccion debe ser un número entero' })
  @IsPositive({ message: 'id_tipo_infraccion debe ser positivo' })
  @IsOptional()
  id_tipo_infraccion?: number;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsString()
  @IsOptional()
  ubicacion?: string;

  @IsNumber()
  @IsOptional()
  importe_multa?: number;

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
