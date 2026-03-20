import { IsInt, IsNumber, IsBoolean, IsOptional, IsString, MaxLength, IsNotEmpty, IsDateString, Min, Max, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateValoresUmaDto {
	@IsInt()
	@Min(2000)
	@Max(2100)
	anio: number;

	@IsNumber({ maxDecimalPlaces: 2 })
	@IsPositive()
	@Type(() => Number)
	valorDiario: number;

	@IsNumber({ maxDecimalPlaces: 2 })
	@IsPositive()
	@Type(() => Number)
	valorMensual: number;

	@IsNumber({ maxDecimalPlaces: 2 })
	@IsPositive()
	@Type(() => Number)
	valorAnual: number;

	@IsString()
	@IsNotEmpty()
	fechaVigencia: string;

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
	fechaRegistro?: Date;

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
