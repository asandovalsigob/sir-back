import { PartialType } from '@nestjs/mapped-types';
import { CreateDetallePagoDto } from './create-detalle-pago.dto';
import {
  IsString,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class UpdateDetallePagoDto extends PartialType(CreateDetallePagoDto) {
  @IsString()
  @IsOptional()
  @MaxLength(26, { message: 'El ID del usuario de actualización debe ser de 26 caracteres' })
  idUsuarioUltimaActualizacion?: string;
}
