import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';

export class CreateObjetoRetiroDto {
  @IsString()
  @MaxLength(100)
  nombre: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsBoolean()
  requiereInventario?: boolean;

  @IsOptional()
  @IsBoolean()
  requiereYarda?: boolean;

  @IsOptional()
  @IsBoolean()
  requiereGrua?: boolean;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
