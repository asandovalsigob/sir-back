import { PartialType } from '@nestjs/mapped-types';
import { CreateObjetoRetiroDto } from './create-objeto-retiro.dto';

export class UpdateObjetoRetiroDto extends PartialType(CreateObjetoRetiroDto) {}
