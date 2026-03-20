import { PartialType } from '@nestjs/mapped-types';
import { CreateTipoInfraccionDto } from './create-tipo-infraccion.dto';
import { IsOptional, IsInt, IsPositive } from 'class-validator';

export class UpdateTipoInfraccionDto extends PartialType(CreateTipoInfraccionDto) {
  @IsOptional()
  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  @IsPositive({ message: 'El ID del usuario debe ser un número positivo' })
  idUsuarioUltimaActualizacion?: number;
}