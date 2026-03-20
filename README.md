# SIR Lite Backend

Sistema de información para administración municipal construido con NestJS, Prisma y PostgreSQL.

## Descripción

API backend para el sistema SIR Lite que incluye gestión de empresas, roles con jerarquías organizacionales, usuarios con autenticación JWT y **sistema avanzado de logging con detección automática de actividades sospechosas**.

## ✨ Nuevas Características

### 🎯 **Sistema de Activity Log Mejorado**

- ✅ **Logging automático** con decoradores simples (`@LogActivity`)
- ✅ **Detección inteligente** de actividades sospechosas
- ✅ **Trazabilidad completa** de operaciones de caja y administración
- ✅ **Cumplimiento** de regulaciones de auditoría

**Documentación completa**:

- [📖 Guía de Implementación Completa](docs/sistema-activity-log-mejorado-implementacion.md)
- [⚡ Guía Rápida (5 minutos)](docs/guia-rapida-activity-log.md)

#### **Uso Súper Simple:**

```typescript
// Solo agregar 1 línea por endpoint
@Post('payments')
@CashierActivity('payment_received') // ← ¡Logging automático!
async createPayment(@Body() data: PaymentDto) {
  return this.paymentService.create(data);
}
```

#### **Detección Automática:**

- ⚠️ Montos > $10,000
- ⚠️ Transacciones fuera de horario laboral
- ⚠️ Patrones inusuales de usuario
- ⚠️ Palabras clave sospechosas

## Tecnologías

- **Framework**: NestJS con TypeScript
- **ORM**: Prisma
- **Base de datos**: PostgreSQL
- **Autenticación**: JWT (JSON Web Tokens)
- **Logging**: Sistema personalizado con detección de anomalías
- **Contenedores**: Docker & Docker Compose

## Instalación y Configuración

### Prerrequisitos

- Node.js 18+
- Docker y Docker Compose
- Git

### Configuración inicial

1. **Clonar el repositorio**

```bash
git clone <url-del-repositorio>
cd sir-lite-backend
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar variables de entorno**

```bash
# Crear archivo .env basado en .env.example
cp .env.example .env
```

4. **Iniciar con Docker**

```bash
# Construir y levantar servicios
docker-compose up -d

# Ver logs del backend
docker-compose logs -f nestjs
```

5. **Ejecutar migraciones**

```bash
# Dentro del contenedor o localmente
npx prisma migrate deploy
```

## Estructura del Proyecto

```
src/
├── auth/                    # Autenticación JWT
├── empresas/               # Gestión de empresas
├── roles/                  # Gestión de roles con jerarquías
├── usuarios/               # Gestión de usuarios
├── log-actividades/        # 🎯 Sistema de logging mejorado
│   ├── decorators/         # Decoradores @LogActivity, @CashierActivity
│   ├── dto/               # DTOs para logging
│   ├── suspicious-activity.service.ts  # Detección de sospechosos
│   ├── activity-log.interceptor.ts     # Interceptor automático
│   └── ...
├── payments/               # 💰 Ejemplo de uso (controller de pagos)
└── prisma.service.ts
```

## API Endpoints

La aplicación incluye los siguientes módulos principales:

- **Auth**: `/auth` - Autenticación y autorización
- **Empresas**: `/empresas` - CRUD de empresas
- **Roles**: `/roles` - CRUD de roles con jerarquías
- **Usuarios**: `/usuarios` - CRUD de usuarios con gestión de perfiles
- **Log Actividades**: `/log-actividades` - 🎯 Sistema de auditoría y logging
  - `GET /log-actividades/estadisticas` - Estadísticas de actividades
  - `GET /log-actividades/recientes` - Actividades recientes
  - `GET /log-actividades?is_suspicious=true` - Actividades sospechosas

## 🚀 Implementación del Sistema de Logging

### **Paso 1: Importar Decoradores**

```typescript
import {
  LogActivity,
  CashierActivity,
  AuthActivity,
  AdminActivity,
  NoAudit,
} from './log-actividades/decorators/log-activity.decorator';
```

### **Paso 2: Aplicar a Controllers (5 minutos)**

```typescript
// Login automático
@Post('login')
@AuthActivity('login')
async login(@Body() body: LoginDto) { /* ... */ }

// Pagos de caja
@Post('payments')
@CashierActivity('payment_received')
async createPayment(@Body() data: PaymentDto) { /* ... */ }

// Operaciones administrativas
@Delete('usuarios/:id')
@AdminActivity('delete_user')
async deleteUser(@Param('id') id: string) { /* ... */ }

// Excluir del logging
@Get('health')
@NoAudit()
async healthCheck() { /* ... */ }
```

### **Paso 3: ¡Listo!**

El sistema automáticamente:

- 📝 Registra todas las actividades
- 🚨 Detecta actividades sospechosas
- 📊 Genera estadísticas
- 🎯 Cumple regulaciones de auditoría

## Desarrollo

```bash
# Modo desarrollo
npm run start:dev

# Compilar
npm run build

# Ejecutar tests
npm run test
```

## Docker

```bash
# Desarrollo con hot-reload
docker-compose up -d

# Reconstruir imagen
docker-compose build --no-cache

# Ver logs
docker-compose logs -f nestjs
```

## Base de Datos

El proyecto utiliza PostgreSQL con el esquema `tepic_municipal` y incluye:

- Sistema de roles jerárquico
- Gestión de empresas
- Usuarios con asignación de roles
- Autenticación segura con bcrypt
- **🎯 Sistema de auditoría completo**:
  - Tabla `log_actividades` con campos expandidos
  - Tabla `activity_config` para configuración dinámica
  - Detección automática de actividades sospechosas
  - Trazabilidad completa de operaciones

## 📊 Monitoreo y Estadísticas

### **Consultas Útiles para Supervisores:**

```sql
-- Actividades sospechosas del día
SELECT u.nombre, l.action, l.monto_afectado, l.customer_name
FROM log_actividades l
JOIN usuarios u ON l.id_usuario = u.id_usuario
WHERE l.is_suspicious = true AND DATE(l.fecha_actividad) = CURRENT_DATE;

-- Estadísticas por cajero
SELECT u.nombre, COUNT(*) as transacciones, SUM(l.monto_afectado) as total
FROM log_actividades l
JOIN usuarios u ON l.id_usuario = u.id_usuario
WHERE DATE(l.fecha_actividad) = CURRENT_DATE
GROUP BY u.id_usuario, u.nombre;
```

### **Endpoints de Monitoreo:**

```bash
# Estadísticas generales
curl http://localhost:7001/log-actividades/estadisticas

# Solo actividades sospechosas
curl http://localhost:7001/log-actividades?is_suspicious=true

# Por usuario específico
curl http://localhost:7001/log-actividades/usuario/{id_usuario}
```

## Puertos

- **Backend API**: http://localhost:7001
- **PostgreSQL**: localhost:7000
