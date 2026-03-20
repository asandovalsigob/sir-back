import { IsString, IsBoolean, IsOptional, MaxLength, IsNotEmpty, IsDateString, IsInt, IsPositive } from 'class-validator';

export class CreateTipoAdeudoDto {
	@IsString()
	@IsNotEmpty()
	@MaxLength(100)
	nombre: string;

	@IsOptional()
	@IsString()
	descripcion?: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	clasificacionIngreso: string;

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
