import { IsString, IsOptional, IsNumber, IsBoolean, IsDate, IsNotEmpty, IsPositive, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateYardasDto {
	@IsString()
	@IsNotEmpty()
	nombre: string;

	@IsString()
	@IsOptional()
	direccion?: string;

	@IsString()
	@IsOptional()
	telefono?: string;

	@IsString()
	@IsOptional()
	encargado?: string;

	@IsNumber()
	@IsOptional()
	@Min(0)
	capacidadMaxima?: number;

	@IsNumber()
	@IsOptional()
	@Min(0)
	tarifaDiaria?: number;

	@IsBoolean()
	@IsOptional()
	activo?: boolean;

	@IsDate()
	@IsOptional()
	@Type(() => Date)
	fechaCreacion?: Date;

	@IsDate()
	@IsOptional()
	@Type(() => Date)
	fechaUltimaActualizacion?: Date;

	@IsNumber()
	@IsNotEmpty()
	@IsPositive()
	idUsuarioCreacion: number;

	@IsNumber()
	@IsOptional()
	@IsPositive()
	idUsuarioUltimaActualizacion?: number;
}
