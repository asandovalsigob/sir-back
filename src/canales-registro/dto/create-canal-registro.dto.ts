import { IsString, IsOptional, IsBoolean, IsNotEmpty, MaxLength, IsNumber } from 'class-validator';

export class CreateCanalRegistroDto {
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
  tipo_canal: string; // web, app_movil, sistema_interno, kiosco, api_externa

  @IsBoolean()
  @IsOptional()
  requiere_sincronizacion?: boolean = false;

  @IsBoolean()
  @IsOptional()
  activo?: boolean = true;

  @IsNumber()
  @IsOptional()
  id_usuario_ultima_actualizacion?: number;
}
