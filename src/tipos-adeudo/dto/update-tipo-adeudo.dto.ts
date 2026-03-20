import { IsString, IsBoolean, IsOptional, MaxLength, IsNotEmpty, IsDateString, IsInt, IsPositive } from 'class-validator';

export class UpdateTipoAdeudoDto {
	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@MaxLength(20)
	codigo?: string;

	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@MaxLength(100)
	nombre?: string;

	@IsOptional()
	@IsString()
	descripcion?: string;

	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	clasificacionIngreso?: string;

	@IsOptional()
	@IsString()
	@MaxLength(20)
	cuentaContable?: string;

	@IsOptional()
	@IsBoolean()
	permiteDescuentos?: boolean;

	@IsOptional()
	@IsBoolean()
	permiteReincidencia?: boolean;

	@IsOptional()
	@IsBoolean()
	requiereVehiculo?: boolean;

	@IsOptional()
	@IsBoolean()
	requierePropiedad?: boolean;

	@IsOptional()
	@IsBoolean()
	requiereNegocio?: boolean;

	@IsOptional()
	@IsBoolean()
	generaRecargos?: boolean;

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
