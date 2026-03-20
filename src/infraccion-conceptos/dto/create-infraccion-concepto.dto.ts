
import { IsNumber, IsString, IsNotEmpty, IsOptional, IsInt, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInfraccionConceptoDto {
  @IsInt({ message: 'idInfraccion debe ser un número entero' })
  @IsPositive({ message: 'idInfraccion debe ser positivo' })
  @IsNotEmpty({ message: 'idInfraccion no debe estar vacío' })
  idInfraccion: number;

  @IsInt({ message: 'idConcepto debe ser un número entero' })
  @IsPositive({ message: 'idConcepto debe ser positivo' })
  @IsNotEmpty({ message: 'idConcepto no debe estar vacío' })
  idConcepto: number;

  @Type(() => Number)
  @IsNumber({}, { message: 'umaAplicada debe ser un número' })
  umaAplicada: number;

  @IsOptional()
  @IsString({ message: 'observaciones debe ser una cadena' })
  observaciones?: string;

  @IsOptional()
  @Type(() => Date)
  fechaAplicacion?: Date;

  @IsOptional()
  @Type(() => Date)
  fechaUltimaActualizacion?: Date;

  @IsInt({ message: 'idUsuarioCreacion debe ser un número entero' })
  @IsPositive({ message: 'idUsuarioCreacion debe ser positivo' })
  @IsNotEmpty({ message: 'idUsuarioCreacion no debe estar vacío' })
  idUsuarioCreacion: number;

  @IsOptional()
  @IsInt({ message: 'idUsuarioUltimaActualizacion debe ser un número entero' })
  @IsPositive({ message: 'idUsuarioUltimaActualizacion debe ser positivo' })
  idUsuarioUltimaActualizacion?: number;
}
