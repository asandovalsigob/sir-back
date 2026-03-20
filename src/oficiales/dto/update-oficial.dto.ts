import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';

export class UpdateOficialDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  numeroOficial?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  apellidoPaterno?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  apellidoMaterno?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
