import { PartialType } from '@nestjs/mapped-types';
import { CreateEvidenciaInfraccionDto } from './create-evidencia-infraccion.dto';

export class UpdateEvidenciaInfraccionDto extends PartialType(CreateEvidenciaInfraccionDto) {}
