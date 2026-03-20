import { IsString, IsOptional, IsBoolean, IsNotEmpty, MaxLength, IsObject, IsInt, IsPositive } from 'class-validator';

export class CreateTerminalDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  descripcion?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  tipoTerminal: string; // caja_fisica, tablet_campo, kiosco, servidor_web, app_movil

  @IsString()
  @IsOptional()
  @MaxLength(100)
  numeroSerie?: string;

  @IsString()
  @IsOptional()
  @MaxLength(17)
  macAddress?: string;

  @IsString()
  @IsOptional()
  @MaxLength(15)
  ipAsignada?: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  ubicacionFisica?: string;

  @IsInt()
  @IsPositive()
  @IsOptional()
  idCaja?: number;

  @IsInt()
  @IsPositive()
  @IsOptional()
  idUsuarioAsignado?: number;

  @IsBoolean()
  @IsOptional()
  activa?: boolean = true;

  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  idUsuarioCreacion: number;

  @IsInt()
  @IsPositive()
  @IsOptional()
  idUsuarioUltimaActualizacion?: number;
}
