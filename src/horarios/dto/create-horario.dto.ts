import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsObject, MaxLength } from 'class-validator';

export class CreateHorarioDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  descripcion?: string;

  @IsObject()
  @IsNotEmpty()
  horario_semanal: any;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  tipo_horario?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  aplica_a_tipo?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
