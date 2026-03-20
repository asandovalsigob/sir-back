import { PartialType } from '@nestjs/mapped-types';
import { CreateDescuentoAplicadoDto } from './create-descuento-aplicado.dto';
import {
  IsString,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class UpdateDescuentoAplicadoDto extends PartialType(CreateDescuentoAplicadoDto) {
  @IsString()
  @IsOptional()
  @MaxLength(26, { message: 'El ID del usuario de actualización debe ser de 26 caracteres' })
  idUsuarioUltimaActualizacion?: string;
}
