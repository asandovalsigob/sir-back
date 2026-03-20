import { PartialType } from '@nestjs/mapped-types';
import { CreatePagoDto } from './create-pago.dto';
import {
  IsString,
  IsOptional,
  MaxLength,
  IsDateString,
} from 'class-validator';

export class UpdatePagoDto extends PartialType(CreatePagoDto) {
  @IsDateString({}, { message: 'La fecha de cancelación debe ser una fecha válida' })
  @IsOptional()
  fechaCancelacion?: string;

  @IsString()
  @IsOptional()
  motivoCancelacion?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26, { message: 'El ID del usuario que canceló debe ser de 26 caracteres' })
  idUsuarioCancelo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(26, { message: 'El ID del usuario de actualización debe ser de 26 caracteres' })
  idUsuarioUltimaActualizacion?: string;
}
