import { IsString, IsBoolean, IsOptional, MaxLength, IsNotEmpty, IsDateString, IsInt, IsPositive } from 'class-validator';

export class CreateArticulosLeyIngresosDto {
	@IsInt()
	@IsPositive()
	idLeyIngresos: number;

	@IsString()
	@IsNotEmpty()
	@MaxLength(20)
	numeroArticulo: string;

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

	@IsString()
	@IsNotEmpty()
	textoCompleto: string;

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
