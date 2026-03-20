import { IsString, IsUUID, IsOptional, IsDecimal, IsBoolean, IsDateString, IsJSON, MaxLength, IsNumber, IsInt } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateLogActividadDto {
  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  id_usuario: number;

  @IsOptional()
  @IsInt({ message: 'El ID de sesión debe ser un número entero' })
  id_sesion?: number;

  @IsInt({ message: 'El ID del módulo-acción debe ser un número entero' })
  id_modulo_accion: number;

  @IsString({ message: 'La acción debe ser una cadena de texto' })
  @MaxLength(100, { message: 'La acción no puede exceder los 100 caracteres' })
  @Transform(({ value }) => value?.trim())
  action: string;

  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  @Transform(({ value }) => value?.trim())
  descripcion: string;

  @IsOptional()
  @IsInt({ message: 'El ID del rol utilizado debe ser un número entero' })
  id_rol_utilizado?: number;

  @IsOptional()
  @IsJSON({ message: 'Los detalles deben ser un JSON válido' })
  details?: any;

  // Mantener compatibilidad con código existente
  @IsOptional()
  @IsJSON({ message: 'El contexto utilizado debe ser un JSON válido' })
  contexto_utilizado?: any;

  @IsOptional()
  @IsString({ message: 'El recurso afectado debe ser una cadena de texto' })
  @MaxLength(100, { message: 'El recurso afectado no puede exceder los 100 caracteres' })
  @Transform(({ value }) => value?.trim())
  recurso_afectado?: string;

  @IsOptional()
  @IsDecimal({ decimal_digits: '2' }, { message: 'El monto afectado debe ser un decimal válido' })
  monto_afectado?: number;

  @IsOptional()
  @IsString({ message: 'El resultado debe ser una cadena de texto' })
  @MaxLength(20, { message: 'El resultado no puede exceder los 20 caracteres' })
  @Transform(({ value }) => value?.trim())
  resultado?: string;

  @IsOptional()
  @IsBoolean({ message: 'requirio_autorizacion debe ser un valor booleano' })
  requirio_autorizacion?: boolean;

  @IsOptional()
  @IsString({ message: 'El ID del usuario que autorizó debe ser una cadena de texto' })
  autorizado_por?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha de actividad debe ser una fecha válida' })
  fecha_actividad?: Date;

  // Nuevos campos según la guía
  @IsOptional()
  @IsString({ message: 'La dirección IP debe ser una cadena de texto' })
  @MaxLength(45, { message: 'La dirección IP no puede exceder los 45 caracteres' })
  ip_address?: string;

  @IsOptional()
  @IsString({ message: 'El user agent debe ser una cadena de texto' })
  user_agent?: string;

  @IsOptional()
  @IsBoolean({ message: 'is_suspicious debe ser un valor booleano' })
  is_suspicious?: boolean;

  @IsOptional()
  @IsString({ message: 'El nombre del cliente debe ser una cadena de texto' })
  @MaxLength(200, { message: 'El nombre del cliente no puede exceder los 200 caracteres' })
  @Transform(({ value }) => value?.trim())
  customer_name?: string;

  @IsOptional()
  @IsString({ message: 'El número de ticket debe ser una cadena de texto' })
  @MaxLength(50, { message: 'El número de ticket no puede exceder los 50 caracteres' })
  @Transform(({ value }) => value?.trim())
  ticket_number?: string;

  @IsOptional()
  @IsString({ message: 'El método de pago debe ser una cadena de texto' })
  @MaxLength(50, { message: 'El método de pago no puede exceder los 50 caracteres' })
  @Transform(({ value }) => value?.trim())
  payment_method?: string;

  @IsOptional()
  @IsString({ message: 'La estación de trabajo debe ser una cadena de texto' })
  @MaxLength(50, { message: 'La estación de trabajo no puede exceder los 50 caracteres' })
  @Transform(({ value }) => value?.trim())
  workstation?: string;

  @IsOptional()
  @IsInt({ message: 'La duración debe ser un número entero' })
  duration_ms?: number;

  @IsOptional()
  @IsString({ message: 'El código de respuesta debe ser una cadena de texto' })
  @MaxLength(10, { message: 'El código de respuesta no puede exceder los 10 caracteres' })
  response_code?: string;
}

// DTO simplificado para registros rápidos como en la guía
export class CreateLogActividadSimpleDto {
  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  id_usuario: number;

  @IsInt({ message: 'El ID del módulo-acción debe ser un número entero' })
  id_modulo_accion: number;

  @IsString({ message: 'La acción debe ser una cadena de texto' })
  @MaxLength(100, { message: 'La acción no puede exceder los 100 caracteres' })
  @Transform(({ value }) => value?.trim())
  action: string;

  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  @Transform(({ value }) => value?.trim())
  descripcion: string;

  @IsOptional()
  @IsString({ message: 'El recurso afectado debe ser una cadena de texto' })
  @MaxLength(100, { message: 'El recurso afectado no puede exceder los 100 caracteres' })
  @Transform(({ value }) => value?.trim())
  recurso_afectado?: string;

  @IsOptional()
  @IsDecimal({ decimal_digits: '2' }, { message: 'El monto afectado debe ser un decimal válido' })
  monto_afectado?: number;

  @IsOptional()
  @IsString({ message: 'El resultado debe ser una cadena de texto' })
  @MaxLength(20, { message: 'El resultado no puede exceder los 20 caracteres' })
  @Transform(({ value }) => value?.trim())
  resultado?: string;

  @IsOptional()
  details?: any;
}

// DTO específico para pagos de caja como en la guía
export class CreateCashierPaymentLogDto {
  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  id_usuario: number;

  @IsString({ message: 'El nombre del cliente debe ser una cadena de texto' })
  @MaxLength(200, { message: 'El nombre del cliente no puede exceder los 200 caracteres' })
  @Transform(({ value }) => value?.trim())
  customer_name: string;

  @IsDecimal({ decimal_digits: '2' }, { message: 'El monto debe ser un decimal válido' })
  amount: number;

  @IsString({ message: 'El concepto debe ser una cadena de texto' })
  @Transform(({ value }) => value?.trim())
  concept: string;

  @IsString({ message: 'El método de pago debe ser una cadena de texto' })
  @MaxLength(50, { message: 'El método de pago no puede exceder los 50 caracteres' })
  @Transform(({ value }) => value?.trim())
  payment_method: string;

  @IsOptional()
  @IsString({ message: 'El número de ticket debe ser una cadena de texto' })
  @MaxLength(50, { message: 'El número de ticket no puede exceder los 50 caracteres' })
  @Transform(({ value }) => value?.trim())
  ticket_number?: string;

  @IsOptional()
  @IsString({ message: 'La estación de trabajo debe ser una cadena de texto' })
  @MaxLength(50, { message: 'La estación de trabajo no puede exceder los 50 caracteres' })
  @Transform(({ value }) => value?.trim())
  workstation?: string;

  @IsOptional()
  details?: any;
}
