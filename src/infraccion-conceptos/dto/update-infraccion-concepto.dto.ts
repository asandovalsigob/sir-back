import { PartialType } from '@nestjs/mapped-types';
import { CreateInfraccionConceptoDto } from './create-infraccion-concepto.dto';

export class UpdateInfraccionConceptoDto extends PartialType(CreateInfraccionConceptoDto) {}
