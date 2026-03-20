import { IsString, IsOptional, IsBoolean, MaxLength, IsInt, IsPositive } from 'class-validator';

export class CreateModeloVehiculoDto {
  @IsInt()
  @IsPositive()
  idSubmarca: number;

  @IsString()
  @MaxLength(100)
  nombre: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
