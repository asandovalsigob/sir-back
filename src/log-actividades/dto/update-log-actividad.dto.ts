import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateLogActividadDto } from './create-log-actividad.dto';

export class UpdateLogActividadDto extends PartialType(
  OmitType(CreateLogActividadDto, ['id_usuario', 'id_modulo_accion'] as const)
) {}
