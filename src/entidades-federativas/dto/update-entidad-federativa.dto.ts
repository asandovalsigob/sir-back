import { PartialType } from '@nestjs/mapped-types';
import { CreateEntidadFederativaDto } from './create-entidad-federativa.dto';

export class UpdateEntidadFederativaDto extends PartialType(CreateEntidadFederativaDto) {}
