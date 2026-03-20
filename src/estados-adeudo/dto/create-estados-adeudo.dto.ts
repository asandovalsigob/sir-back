import {
  IsString,
  IsBoolean,
  IsOptional,
  MaxLength,
  Matches,
  IsNotEmpty,
  IsInt,
  IsPositive,
} from 'class-validator';

export class CreateEstadosAdeudoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  @Matches(/^[A-Z0-9_]+$/, {
    message:
      'El código debe estar en MAYÚSCULAS y solo puede contener letras, números y guiones bajos',
  })
  codigo: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsBoolean()
  esEstadoFinal?: boolean;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsInt()
  @IsPositive()
  idUsuarioCreacion: number;
}
