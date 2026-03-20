import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';

export class CreateMarcaVehiculoDto {
  @IsString()
  @MaxLength(100)
  nombre: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
