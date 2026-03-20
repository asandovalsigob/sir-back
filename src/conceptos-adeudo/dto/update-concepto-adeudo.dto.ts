import { PartialType } from '@nestjs/mapped-types';
import { CreateConceptoAdeudoDto } from './create-concepto-adeudo.dto';

export class UpdateConceptoAdeudoDto extends PartialType(CreateConceptoAdeudoDto) {}
