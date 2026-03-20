import { PartialType } from '@nestjs/mapped-types';
import { CreateClasificacionLicenciaDto } from './create-clasificacion-licencia.dto';

export class UpdateClasificacionLicenciaDto extends PartialType(CreateClasificacionLicenciaDto) {}
