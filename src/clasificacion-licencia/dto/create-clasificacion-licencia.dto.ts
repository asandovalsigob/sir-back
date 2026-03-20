import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';

export class CreateClasificacionLicenciaDto {
  @IsString()
  @MaxLength(100)
  nombre: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
