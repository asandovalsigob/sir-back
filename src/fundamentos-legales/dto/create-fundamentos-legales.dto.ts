import { IsString, IsBoolean, IsOptional, MaxLength, IsNotEmpty, IsDateString, IsInt, IsPositive } from 'class-validator';

export class CreateFundamentosLegalesDto {
	@IsString()
	@IsNotEmpty()
	@MaxLength(200)
	nombre: string;

	@IsOptional()
	@IsString()
	descripcion?: string;

	@IsOptional()
	@IsString()
	articuloCompleto?: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	tipoFundamento: string;

	@IsOptional()
	@IsBoolean()
	activo?: boolean;

	@IsOptional()
	@IsDateString()
	fechaCreacion?: Date;

	@IsOptional()
	@IsDateString()
	fechaUltimaActualizacion?: Date;

	@IsInt()
	@IsPositive()
	idUsuarioCreacion: number;

	@IsOptional()
	@IsInt()
	@IsPositive()
	idUsuarioUltimaActualizacion?: number;
}
