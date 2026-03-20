import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsObject, MaxLength } from 'class-validator';

export class CreateEmpresaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  nombre: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  tipo: string;

  @IsOptional()
  @IsObject()
  configuracion?: any;

  @IsOptional()
  @IsBoolean()
  activa?: boolean;
}
