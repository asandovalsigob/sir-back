import { PartialType } from '@nestjs/mapped-types';
import { CreateAnioVehiculoDto } from './create-anio-vehiculo.dto';

export class UpdateAnioVehiculoDto extends PartialType(CreateAnioVehiculoDto) {}
