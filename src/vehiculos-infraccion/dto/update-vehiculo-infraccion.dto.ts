import { PartialType } from '@nestjs/mapped-types';
import { CreateVehiculoInfraccionDto } from './create-vehiculo-infraccion.dto';

export class UpdateVehiculoInfraccionDto extends PartialType(CreateVehiculoInfraccionDto) {}
