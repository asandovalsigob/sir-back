import { PartialType } from '@nestjs/mapped-types';
import { CreateDireccionInfraccionDto } from './create-direccion-infraccion.dto';
import { IsOptional, IsNumber } from 'class-validator';

export class UpdateDireccionInfraccionDto extends PartialType(CreateDireccionInfraccionDto) {
  @IsOptional()
  @IsNumber()
  idUsuarioUltimaActualizacion?: number;
}
