import { PartialType } from '@nestjs/mapped-types';
import { CreateConceptoDescuentoDto } from './create-concepto-descuento.dto';

export class UpdateConceptoDescuentoDto extends PartialType(CreateConceptoDescuentoDto) {}
