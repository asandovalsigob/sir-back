import { PartialType } from '@nestjs/mapped-types';
import { CreateTipoAdeudoDescuentoDto } from './create-tipo-adeudo-descuento.dto';

export class UpdateTipoAdeudoDescuentoDto extends PartialType(CreateTipoAdeudoDescuentoDto) {}
