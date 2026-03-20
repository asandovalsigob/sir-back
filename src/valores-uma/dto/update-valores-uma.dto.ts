import { IsInt, IsNumber, IsBoolean, IsOptional, IsString, MaxLength, IsDateString, Min, Max, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateValoresUmaDto {
	@IsOptional()
	@IsInt()
	@Min(2000)
	@Max(2100)
	anio?: number;

	@IsOptional()
	@IsNumber({ maxDecimalPlaces: 2 })
	@IsPositive()
	@Type(() => Number)
	valorDiario?: number;

	@IsOptional()
	@IsNumber({ maxDecimalPlaces: 2 })
	@IsPositive()
	@Type(() => Number)
	valorMensual?: number;

	@IsOptional()
	@IsNumber({ maxDecimalPlaces: 2 })
	@IsPositive()
	@Type(() => Number)
	valorAnual?: number;

	@IsOptional()
	@IsString()
	fechaVigencia?: string;

	@IsOptional()
	@IsBoolean()
	esVigente?: boolean;

	@IsOptional()
	@IsString()
	@MaxLength(100)
	diarioOficial?: string;

	@IsOptional()
	@IsString()
	fechaPublicacionDOF?: string;

	@IsOptional()
	@IsDateString()
	fechaUltimaActualizacion?: Date;

	@IsOptional()
	@IsInt()
	@IsPositive()
	idUsuarioUltimaActualizacion?: number;
}
