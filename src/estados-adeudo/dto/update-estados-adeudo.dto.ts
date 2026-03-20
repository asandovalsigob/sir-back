import { PartialType } from '@nestjs/mapped-types';
import { CreateEstadosAdeudoDto } from './create-estados-adeudo.dto.js';
import { IsOptional, IsInt, IsPositive } from 'class-validator';

export class UpdateEstadosAdeudoDto extends PartialType(CreateEstadosAdeudoDto) {
  @IsOptional()
  @IsInt()
  @IsPositive()
  idUsuarioUltimaActualizacion?: number;
}
