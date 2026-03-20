import { IsString, IsBoolean, IsOptional, MaxLength, IsNotEmpty, IsDateString, IsInt, IsPositive } from 'class-validator';

export class UpdateFundamentosLegalesDto {
	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@MaxLength(20)
	codigo?: string;

	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@MaxLength(200)
	nombre?: string;

	@IsOptional()
	@IsString()
	descripcion?: string;

	@IsOptional()
	@IsString()
	articuloCompleto?: string;

	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	tipoFundamento?: string;

	@IsOptional()
	@IsBoolean()
	activo?: boolean;

	@IsOptional()
	@IsDateString()
	fechaUltimaActualizacion?: Date;

	@IsOptional()
	@IsInt()
	@IsPositive()
	idUsuarioUltimaActualizacion?: number;
}
