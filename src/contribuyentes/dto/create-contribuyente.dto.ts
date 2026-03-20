import { IsString, IsOptional, IsBoolean, IsDateString, IsIn, MaxLength, IsEmail, ValidateIf, IsNumber } from 'class-validator';

export class CreateContribuyenteDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  cuentaMX?: string;

  @IsOptional()
  @IsString()
  tokenLlaveMexico?: string;

  @IsString()
  @IsIn(['fisica', 'moral'])
  tipoPersona: 'fisica' | 'moral';

  // Campos para persona física
  @ValidateIf(o => o.tipoPersona === 'fisica')
  @IsString()
  @MaxLength(100)
  nombre?: string;

  @ValidateIf(o => o.tipoPersona === 'fisica')
  @IsString()
  @MaxLength(100)
  apellidoPaterno?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  apellidoMaterno?: string;

  // Campo para persona moral
  @ValidateIf(o => o.tipoPersona === 'moral')
  @IsString()
  @MaxLength(300)
  razonSocial?: string;

  @IsOptional()
  @IsDateString()
  fechaNacimiento?: string;

  @IsOptional()
  @IsString()
  @IsIn(['masculino', 'femenino', 'otro'])
  genero?: 'masculino' | 'femenino' | 'otro';

  @IsOptional()
  @IsString()
  @MaxLength(18)
  curp?: string;

  @IsOptional()
  @IsString()
  @MaxLength(13)
  rfc?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean = true;

  @IsOptional()
  @IsNumber()
  idUsuarioCreacion?: number;
}