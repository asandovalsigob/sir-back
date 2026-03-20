import { PartialType } from '@nestjs/mapped-types';
import { CreateInfractorNoRegistradoDto } from './create-infractor-no-registrado.dto';
import { IsOptional, IsInt, IsPositive } from 'class-validator';

export class UpdateInfractorNoRegistradoDto extends PartialType(CreateInfractorNoRegistradoDto) {
  @IsOptional()
  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  @IsPositive({ message: 'El ID del usuario debe ser un número positivo' })
  idUsuarioUltimaActualizacion?: number;
}
