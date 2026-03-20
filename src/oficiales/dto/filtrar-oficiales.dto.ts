import { IsString, IsOptional } from 'class-validator';

export class FiltrarOficialesDto {
  @IsOptional()
  @IsString()
  numeroOficial?: string;

  @IsOptional()
  @IsString()
  nombre?: string;
  
  @IsOptional()
  page?: number;

  @IsOptional()
  pageSize?: number;
}
