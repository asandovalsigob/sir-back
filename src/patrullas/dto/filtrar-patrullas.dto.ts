import { IsString, IsOptional, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';

export class FiltrarPatrullasDto {
  @IsOptional()
  @IsString()
  numeroPatrulla?: string;

  @IsOptional()
  @IsString()
  placas?: string;

  @IsOptional()
  @IsString()
  modelo?: string;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  activo?: boolean;

  @IsOptional()
  page?: number;

  @IsOptional()
  pageSize?: number;
}
