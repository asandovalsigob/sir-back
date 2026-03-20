import { IsString, IsOptional, IsBoolean, MaxLength, Matches } from 'class-validator';

export class CreateColorVehiculoDto {
  @IsString()
  @MaxLength(50)
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(7)
  @Matches(/^#[0-9A-Fa-f]{6}$/, {
    message: 'El código hexadecimal debe tener el formato #RRGGBB (ej: #FF0000)',
  })
  codigoHex?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
