import { PartialType } from '@nestjs/mapped-types';
import { CreateModeloVehiculoDto } from './create-modelo-vehiculo.dto';

export class UpdateModeloVehiculoDto extends PartialType(CreateModeloVehiculoDto) {}
