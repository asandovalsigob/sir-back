import { IsString, IsBoolean, IsOptional, MaxLength, IsInt, IsPositive } from 'class-validator';

export class CreateCategoriaEvidenciaDto {
  @IsString()
  @MaxLength(100)
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(250)
  descripcion?: string;

  @IsOptional()
  @IsBoolean()
  esPublico?: boolean;

  @IsInt()
  @IsPositive()
  idUsuarioCreacion: number;
}
