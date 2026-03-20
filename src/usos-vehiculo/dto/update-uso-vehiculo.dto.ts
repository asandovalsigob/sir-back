import { PartialType } from '@nestjs/mapped-types';
import { CreateUsoVehiculoDto } from './create-uso-vehiculo.dto';

export class UpdateUsoVehiculoDto extends PartialType(CreateUsoVehiculoDto) {}
