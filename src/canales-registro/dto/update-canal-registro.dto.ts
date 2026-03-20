import { PartialType } from '@nestjs/mapped-types';
import { CreateCanalRegistroDto } from './create-canal-registro.dto';

export class UpdateCanalRegistroDto extends PartialType(CreateCanalRegistroDto) {}
