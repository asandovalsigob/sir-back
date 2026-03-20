import { SetMetadata } from '@nestjs/common';

export interface LogActivityOptions {
  action: string;
  trackMoney?: boolean;
  includeBody?: boolean;
  includeQuery?: boolean;
  excludeFields?: string[];
  description?: string;
  isCritical?: boolean;
  requiresAuthorization?: boolean;
  customFields?: {
    customerNameField?: string;
    ticketNumberField?: string;
    paymentMethodField?: string;
  };
}

export const LOG_ACTIVITY_KEY = 'LOG_ACTIVITY';

/**
 * Decorador mágico que marca un endpoint para logging automático
 * 
 * @param options Configuración del logging
 * 
 * Ejemplo de uso:
 * ```typescript
 * @LogActivity({ 
 *   action: 'create_payment', 
 *   trackMoney: true,
 *   description: 'Registro de pago en caja'
 * })
 * @Post('payments')
 * async createPayment(@Body() data: PaymentDto) {
 *   return this.paymentService.create(data);
 * }
 * ```
 */
export const LogActivity = (options: LogActivityOptions) => {
  return SetMetadata(LOG_ACTIVITY_KEY, options);
};

/**
 * Decorador para excluir un endpoint del logging automático
 * 
 * Ejemplo de uso:
 * ```typescript
 * @NoAudit()
 * @Get('health')
 * health() {
 *   return { status: 'OK' };
 * }
 * ```
 */
export const NoAudit = () => {
  return SetMetadata('NO_AUDIT', true);
};

/**
 * Decorador específico para operaciones de caja
 * 
 * Ejemplo de uso:
 * ```typescript
 * @CashierActivity('payment_received')
 * @Post('cashier/payment')
 * async receivePayment(@Body() data: PaymentDto) {
 *   return this.cashierService.receivePayment(data);
 * }
 * ```
 */
export const CashierActivity = (action: string, description?: string) => {
  return LogActivity({
    action,
    trackMoney: true,
    includeBody: true,
    description: description || `Operación de caja: ${action}`,
    isCritical: true,
    customFields: {
      customerNameField: 'customerName',
      ticketNumberField: 'ticketNumber',
      paymentMethodField: 'paymentMethod',
    },
  });
};

/**
 * Decorador específico para operaciones de login/logout
 */
export const AuthActivity = (action: string) => {
  return LogActivity({
    action,
    trackMoney: false,
    includeBody: false, // No loggear passwords
    description: `Actividad de autenticación: ${action}`,
    isCritical: true,
    excludeFields: ['password', 'password_hash', 'token'],
  });
};

/**
 * Decorador específico para operaciones administrativas críticas
 */
export const AdminActivity = (action: string, description?: string) => {
  return LogActivity({
    action,
    trackMoney: false,
    includeBody: true,
    description: description || `Operación administrativa: ${action}`,
    isCritical: true,
    requiresAuthorization: true,
    excludeFields: ['password', 'password_hash', 'jwt_secret'],
  });
};
