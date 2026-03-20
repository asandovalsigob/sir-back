import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';

export class UpdatePatrullaDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  numeroPatrulla?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  placas?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  modelo?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
