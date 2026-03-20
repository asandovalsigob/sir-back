import { IsOptional, IsString, IsBoolean, MaxLength } from 'class-validator';

export class FiltrarHorariosDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  codigo?: string;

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
