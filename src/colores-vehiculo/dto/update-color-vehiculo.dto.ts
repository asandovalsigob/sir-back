import { PartialType } from '@nestjs/mapped-types';
import { CreateColorVehiculoDto } from './create-color-vehiculo.dto';

export class UpdateColorVehiculoDto extends PartialType(CreateColorVehiculoDto) {}
