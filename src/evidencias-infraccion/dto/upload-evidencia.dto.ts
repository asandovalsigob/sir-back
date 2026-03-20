import { IsString, IsOptional, IsNumber, MaxLength, IsInt, IsPositive } from 'class-validator';

export class UploadEvidenciaDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  idCategoriaEvidencia?: number;

  @IsOptional()
  @IsNumber()
  ordenVisualizacion?: number;

  @IsOptional()
  @IsString()
  descripcion?: string;
}
