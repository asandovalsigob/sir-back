import { PartialType } from '@nestjs/mapped-types';
import { CreateYardasDto } from './create-yardas.dto';

export class UpdateYardasDto extends PartialType(CreateYardasDto) {}
