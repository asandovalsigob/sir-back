import { PartialType } from '@nestjs/mapped-types';
import { CreateSubmarcaVehiculoDto } from './create-submarca-vehiculo.dto';

export class UpdateSubmarcaVehiculoDto extends PartialType(CreateSubmarcaVehiculoDto) {}
