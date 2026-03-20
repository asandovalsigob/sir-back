import { PartialType } from '@nestjs/mapped-types';
import { CreateCategoriaEvidenciaDto } from './create-categoria-evidencia.dto';
import { IsOptional, IsBoolean, IsInt, IsPositive } from 'class-validator';

export class UpdateCategoriaEvidenciaDto extends PartialType(CreateCategoriaEvidenciaDto) {
  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsInt()
  @IsPositive()
  idUsuarioUltimaActualizacion: number;
}
