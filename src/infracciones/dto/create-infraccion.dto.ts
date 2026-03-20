import { IsString, IsNumber, IsOptional, IsBoolean, IsDateString, Length, IsInt, IsPositive } from 'class-validator';

export class CreateInfraccionDto {
  // FOLIO - Se genera automáticamente si no se proporciona
  @IsString()
  @IsOptional()
  folio?: string;

  // FOLIO BOLETA (opcional)
  @IsString()
  @IsOptional()
  folioBoleta?: string;

  // PRUEBA ALCOHOLEMIA (opcional)
  @IsBoolean()
  @IsOptional()
  pruebaAlcoholemia?: boolean;

  // RESULTADO PRUEBA ALCOHOLEMIA (opcional)
  @IsString()
  @IsOptional()
  resultadoPruebaAlcoholemia?: string;

  // FECHA Y HORA (REQUERIDO)
  @IsDateString()
  fechaHora: string;

  // IDENTIFICACIÓN DEL INFRACTOR (AMBOS OPCIONALES)
  @IsInt({ message: 'idContribuyente debe ser un número entero' })
  @IsPositive({ message: 'idContribuyente debe ser un número positivo' })
  @IsOptional()
  idContribuyente?: number;

  @IsInt({ message: 'idInfractorNoRegistrado debe ser un número entero' })
  @IsPositive({ message: 'idInfractorNoRegistrado debe ser un número positivo' })
  @IsOptional()
  idInfractorNoRegistrado?: number;

  // TIPO DE INFRACCIÓN (REQUERIDO)
  @IsInt({ message: 'idTipoInfraccion debe ser un número entero' })
  @IsPositive({ message: 'idTipoInfraccion debe ser un número positivo' })
  idTipoInfraccion: number;

  // VEHÍCULOS (AMBOS OPCIONALES)
  @IsInt({ message: 'idVehiculoOficial debe ser un número entero' })
  @IsPositive({ message: 'idVehiculoOficial debe ser un número positivo' })
  @IsOptional()
  idVehiculoOficial?: number;

  @IsInt({ message: 'idVehiculoInfraccion debe ser un número entero' })
  @IsPositive({ message: 'idVehiculoInfraccion debe ser un número positivo' })
  @IsOptional()
  idVehiculoInfraccion?: number;

  // UBICACIÓN (OPCIONAL)
  @IsInt({ message: 'idDireccionInfraccion debe ser un número entero' })
  @IsPositive({ message: 'idDireccionInfraccion debe ser un número positivo' })
  @IsOptional()
  idDireccionInfraccion?: number;

  // AUTORIDAD (OFICIAL REQUERIDO, PATRULLA OPCIONAL)
  @IsInt({ message: 'idOficial debe ser un número entero' })
  @IsPositive({ message: 'idOficial debe ser un número positivo' })
  idOficial: number;

  @IsInt({ message: 'idPatrulla debe ser un número entero' })
  @IsPositive({ message: 'idPatrulla debe ser un número positivo' })
  @IsOptional()
  idPatrulla?: number;

  // ESTADO (REQUERIDO)
  @IsInt({ message: 'idEstado debe ser un número entero' })
  @IsPositive({ message: 'idEstado debe ser un número positivo' })
  idEstado: number;

  // ORIGEN DEL REGISTRO (CANAL REQUERIDO, TERMINAL OPCIONAL)
  @IsInt({ message: 'idCanalRegistro debe ser un número entero' })
  @IsPositive({ message: 'idCanalRegistro debe ser un número positivo' })
  idCanalRegistro: number;

  @IsInt({ message: 'idTerminal debe ser un número entero' })
  @IsPositive({ message: 'idTerminal debe ser un número positivo' })
  @IsOptional()
  idTerminal?: number;

  // MONTO (OPCIONAL)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  montoInfraccion?: number;

  // MONTO CON DESCUENTO (OPCIONAL)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  montoConDescuento?: number;

  // OBSERVACIONES (TODAS OPCIONALES)
  @IsString()
  @IsOptional()
  observacionesGenerales?: string;

  @IsString()
  @IsOptional()
  observacionesInfraccion?: string;

  @IsString()
  @IsOptional()
  observacionesInfractor?: string;

  @IsString()
  @IsOptional()
  observacionesVehiculo?: string;

  // CAMPOS DE CONTROL (TODOS OPCIONALES)
  @IsBoolean()
  @IsOptional()
  tieneMalComportamiento?: boolean;

  @IsDateString()
  @IsOptional()
  fechaSincronizacion?: string;

  @IsString()
  @IsOptional()
  estadoSincronizacion?: string;

  // CAMPOS DE CANCELACIÓN (TODOS OPCIONALES)
  @IsDateString()
  @IsOptional()
  fechaCancelacion?: string;

  @IsString()
  @IsOptional()
  motivoCancelacion?: string;

  @IsInt({ message: 'idUsuarioCancelo debe ser un número entero' })
  @IsPositive({ message: 'idUsuarioCancelo debe ser un número positivo' })
  @IsOptional()
  idUsuarioCancelo?: number;

  // USUARIO CREACIÓN (REQUERIDO)
  @IsInt({ message: 'idUsuarioCreacion debe ser un número entero' })
  @IsPositive({ message: 'idUsuarioCreacion debe ser un número positivo' })
  idUsuarioCreacion: number;

  // USUARIO ACTUALIZACIÓN (OPCIONAL)
  @IsInt({ message: 'idUsuarioUltimaActualizacion debe ser un número entero' })
  @IsPositive({ message: 'idUsuarioUltimaActualizacion debe ser un número positivo' })
  @IsOptional()
  idUsuarioUltimaActualizacion?: number;
}