import { PartialType } from '@nestjs/mapped-types';
import { CreateLeyIngresosDto } from './create-ley-ingresos.dto.js';
import { IsOptional, IsInt, IsPositive } from 'class-validator';

export class UpdateLeyIngresosDto extends PartialType(CreateLeyIngresosDto) {
  @IsOptional()
  @IsInt()
  @IsPositive()
  idUsuarioUltimaActualizacion?: number;
}
