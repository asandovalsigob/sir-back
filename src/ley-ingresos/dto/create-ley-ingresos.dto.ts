import {
  IsInt,
  IsString,
  IsDateString,
  IsBoolean,
  IsOptional,
  MaxLength,
  Min,
  IsPositive,
} from 'class-validator';

export class CreateLeyIngresosDto {
  @IsInt()
  @Min(1900)
  anioVigencia: number;

  @IsString()
  @MaxLength(50)
  numeroLey: string;

  @IsDateString()
  fechaAprobacion: string;

  @IsDateString()
  fechaPublicacion: string;

  @IsDateString()
  fechaInicioVigencia: string;

  @IsDateString()
  fechaFinVigencia: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  numeroGacetaMunicipal?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  numeroSesionCabildo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  numeroActaCabildo?: string;

  @IsOptional()
  @IsBoolean()
  esVigente?: boolean;

  @IsInt()
  @IsPositive()
  idUsuarioCreacion: number;
}
