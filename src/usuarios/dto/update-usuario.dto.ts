import { IsString, IsEmail, IsOptional, IsBoolean, IsDateString, MaxLength, IsArray, ValidateNested, IsInt, IsPositive } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { AsignarRolDto } from './asignar-rol.dto';

export class UpdateUsuarioDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  id_empresa?: number;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  numero_empleado?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  nombre_usuario?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(100)
  email?: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  apellido_paterno?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  apellido_materno?: string;

  @IsOptional()
  @IsString()
  @MaxLength(18)
  curp?: string;

  @IsOptional()
  @IsString()
  @MaxLength(13)
  rfc?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  departamento?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  puesto?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  nivel?: string;

  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      // Si es una fecha en formato YYYY-MM-DD, convertirla a ISO string
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return new Date(value + 'T00:00:00.000Z').toISOString();
      }
      return value;
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    return value;
  })
  fecha_ingreso?: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  id_horario_base?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  id_rol_por_defecto?: number;

  @IsOptional()
  @IsString()
  @MaxLength(15)
  telefono?: string;

  @IsOptional()
  @IsString()
  @MaxLength(15)
  celular?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  extension?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AsignarRolDto)
  roles?: AsignarRolDto[];
}
