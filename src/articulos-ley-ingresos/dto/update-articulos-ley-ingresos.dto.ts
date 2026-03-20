import { IsString, IsBoolean, IsOptional, MaxLength, IsNotEmpty, IsDateString, IsInt, IsPositive } from 'class-validator';

export class UpdateArticulosLeyIngresosDto {
	@IsOptional()
	@IsInt()
	@IsPositive()
	idLeyIngresos?: number;

	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@MaxLength(20)
	numeroArticulo?: string;

	@IsOptional()
	@IsString()
	@MaxLength(20)
	fraccion?: string;

	@IsOptional()
	@IsString()
	@MaxLength(10)
	inciso?: string;

	@IsOptional()
	@IsString()
	@MaxLength(10)
	parrafo?: string;

	@IsOptional()
	@IsString()
	@MaxLength(200)
	titulo?: string;

	@IsOptional()
	@IsString()
	@IsNotEmpty()
	textoCompleto?: string;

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
