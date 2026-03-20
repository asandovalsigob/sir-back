import { IsString, IsOptional, IsBoolean, IsObject, MaxLength } from 'class-validator';

export class UpdateEmpresaDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  nombre?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  tipo?: string;

  @IsOptional()
  @IsObject()
  configuracion?: any;

  @IsOptional()
  @IsBoolean()
  activa?: boolean;
}
