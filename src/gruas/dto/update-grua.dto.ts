import { PartialType } from '@nestjs/mapped-types';
import { CreateGruaDto } from './create-grua.dto';

export class UpdateGruaDto extends PartialType(CreateGruaDto) {}
