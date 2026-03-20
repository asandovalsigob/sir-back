import { Injectable } from '@nestjs/common';

export interface LoggingRule {
  path: string;
  methods: string[];
  enabled: boolean;
  includeBody?: boolean;
  includeQuery?: boolean;
  includeHeaders?: boolean;
  excludeFields?: string[];
  description?: string;
}

export interface LoggingConfig {
  enabled: boolean;
  defaultLevel: 'info' | 'warn' | 'debug' | 'error';
  excludePaths: string[];
  includePaths: string[];
  rules: LoggingRule[];
  sensitiveFields: string[];
  maxBodySize: number; // en bytes
  retentionDays: number;
}

@Injectable()
export class LoggingConfigService {
  private readonly config: LoggingConfig = {
    enabled: true,
    defaultLevel: 'info',
    excludePaths: [
      '/health',
      '/test/',
      '/swagger',
      '/favicon.ico',
      '/.well-known',
      '/metrics',
      '/ping',
      '/log-actividades/', // Evitar recursión
    ],
    includePaths: [
      '/usuarios/',
      '/roles/',
      '/permisos/',
      '/empresas/',
      '/auth/',
      '/modulos/',
      '/acciones/',
      '/horarios/',
    ],
    rules: [
      // Reglas específicas para diferentes endpoints
      {
        path: '/auth/login',
        methods: ['POST'],
        enabled: true,
        includeBody: false, // No loggear passwords
        includeQuery: false,
        description: 'Inicio de sesión'
      },
      {
        path: '/auth/logout',
        methods: ['POST', 'DELETE'],
        enabled: true,
        includeBody: true,
        description: 'Cierre de sesión'
      },
      {
        path: '/usuarios',
        methods: ['POST', 'PUT', 'PATCH', 'DELETE'],
        enabled: true,
        includeBody: true,
        excludeFields: ['password', 'password_hash', 'jwt_secret'],
        description: 'Gestión de usuarios'
      },
      {
        path: '/usuarios',
        methods: ['GET'],
        enabled: true,
        includeQuery: true,
        description: 'Consulta de usuarios'
      },
      {
        path: '/roles',
        methods: ['POST', 'PUT', 'PATCH', 'DELETE'],
        enabled: true,
        includeBody: true,
        description: 'Gestión de roles'
      },
      {
        path: '/permisos',
        methods: ['POST', 'PUT', 'PATCH', 'DELETE'],
        enabled: true,
        includeBody: true,
        description: 'Gestión de permisos'
      },
      {
        path: '/empresas',
        methods: ['POST', 'PUT', 'PATCH', 'DELETE'],
        enabled: true,
        includeBody: true,
        description: 'Gestión de empresas'
      },
      // Reglas para operaciones de consulta importantes
      {
        path: '/usuarios/*/perfil',
        methods: ['GET'],
        enabled: true,
        description: 'Consulta de perfil de usuario'
      },
      {
        path: '/usuarios/estadisticas',
        methods: ['GET'],
        enabled: true,
        includeQuery: true,
        description: 'Consulta de estadísticas de usuarios'
      },
    ],
    sensitiveFields: [
      'password',
      'password_hash',
      'jwt_secret',
      'token',
      'authorization',
      'credit_card',
      'ssn',
      'phone',
      'email',
      'access_token',
      'refresh_token',
    ],
    maxBodySize: 10240, // 10KB
    retentionDays: 365, // 1 año
  };

  getConfig(): LoggingConfig {
    return { ...this.config };
  }

  isPathEnabled(path: string, method: string): boolean {
    if (!this.config.enabled) {
      return false;
    }

    // Verificar exclusiones primero
    if (this.isPathExcluded(path)) {
      return false;
    }

    // Verificar reglas específicas
    const rule = this.findRule(path, method);
    if (rule) {
      return rule.enabled;
    }

    // Verificar inclusiones generales
    return this.isPathIncluded(path);
  }

  getRuleForPath(path: string, method: string): LoggingRule | null {
    return this.findRule(path, method);
  }

  shouldIncludeBody(path: string, method: string): boolean {
    const rule = this.findRule(path, method);
    return rule?.includeBody ?? false;
  }

  shouldIncludeQuery(path: string, method: string): boolean {
    const rule = this.findRule(path, method);
    return rule?.includeQuery ?? true;
  }

  shouldIncludeHeaders(path: string, method: string): boolean {
    const rule = this.findRule(path, method);
    return rule?.includeHeaders ?? false;
  }

  getExcludedFields(path: string, method: string): string[] {
    const rule = this.findRule(path, method);
    return [...this.config.sensitiveFields, ...(rule?.excludeFields ?? [])];
  }

  getMaxBodySize(): number {
    return this.config.maxBodySize;
  }

  getRetentionDays(): number {
    return this.config.retentionDays;
  }

  private isPathExcluded(path: string): boolean {
    return this.config.excludePaths.some(excludePath => {
      if (excludePath.endsWith('/')) {
        return path.startsWith(excludePath);
      }
      return path.includes(excludePath);
    });
  }

  private isPathIncluded(path: string): boolean {
    return this.config.includePaths.some(includePath => {
      if (includePath.endsWith('/')) {
        return path.startsWith(includePath);
      }
      return path.includes(includePath);
    });
  }

  private findRule(path: string, method: string): LoggingRule | null {
    return this.config.rules.find(rule => {
      // Verificar si el método coincide
      if (!rule.methods.includes(method.toUpperCase())) {
        return false;
      }

      // Verificar si el path coincide (soporta wildcards básicos)
      if (rule.path.includes('*')) {
        const regex = new RegExp(rule.path.replace(/\*/g, '[^/]+'));
        return regex.test(path);
      }

      return path.startsWith(rule.path);
    }) || null;
  }

  // Método para actualizar la configuración dinámicamente
  updateConfig(newConfig: Partial<LoggingConfig>): void {
    Object.assign(this.config, newConfig);
  }

  // Método para agregar una regla
  addRule(rule: LoggingRule): void {
    this.config.rules.push(rule);
  }

  // Método para remover una regla
  removeRule(path: string, method: string): void {
    this.config.rules = this.config.rules.filter(rule => 
      !(rule.path === path && rule.methods.includes(method))
    );
  }

  // Método para obtener estadísticas de configuración
  getConfigStats(): {
    totalRules: number;
    enabledRules: number;
    excludedPaths: number;
    includedPaths: number;
    sensitiveFields: number;
  } {
    return {
      totalRules: this.config.rules.length,
      enabledRules: this.config.rules.filter(rule => rule.enabled).length,
      excludedPaths: this.config.excludePaths.length,
      includedPaths: this.config.includePaths.length,
      sensitiveFields: this.config.sensitiveFields.length,
    };
  }
}
