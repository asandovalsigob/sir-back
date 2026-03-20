import { IsString, IsOptional, IsNumber, Length, IsIn, IsInt, IsPositive, IsEnum } from 'class-validator';
import { TipoIdentificacionVehiculo } from 'src/common/enums/tipo-identificacion-vehiculo.enum';
import { TipoServicioVehiculo } from 'src/common/enums/tipo-servicio-vehiculo.enum';

export class CreateVehiculoInfraccionDto {
  @IsEnum(TipoIdentificacionVehiculo, {
    message: 'El tipo de identificación debe ser: placas, sin_placas, permiso_provisional, permiso_menores_edad o placas_americanas'
  })
  tipoIdentificacion: TipoIdentificacionVehiculo;


  @IsOptional()
  @IsString()
  @Length(1, 20, { message: 'La placa debe tener entre 1 y 20 caracteres' })
  placaCapturada?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50, { message: 'El número de permiso debe tener entre 1 y 50 caracteres' })
  numeroPermiso?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50, { message: 'El número económico debe tener entre 1 y 50 caracteres' })
  numeroEconomico?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100, { message: 'La marca capturada debe tener entre 1 y 100 caracteres' })
  marcaCapturada?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100, { message: 'La submarca capturada debe tener entre 1 y 100 caracteres' })
  submarcaCapturada?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100, { message: 'El modelo capturado debe tener entre 1 y 100 caracteres' })
  modeloCapturado?: string;

  @IsOptional()
  @IsNumber({}, { message: 'El año capturado debe ser un número' })
  anioCapturado?: number;

  @IsOptional()
  @IsString()
  @Length(1, 50, { message: 'El color capturado debe tener entre 1 y 50 caracteres' })
  colorCapturado?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50, { message: 'El tipo de vehículo capturado debe tener entre 1 y 50 caracteres' })
  tipoVehiculoCapturado?: string;

  @IsOptional()
  @IsString()
  @Length(17, 17, { message: 'El VIN debe tener exactamente 17 caracteres' })
  vin?: string;

  @IsOptional()
  @IsInt({ message: 'El año del permiso debe ser un número entero' })
  anioPermiso?: number;

  @IsOptional()
  @IsString()
  @Length(1, 100, { message: 'El lugar de expedición debe tener entre 1 y 100 caracteres' })
  lugarExpedicion?: string;

  @IsOptional()
  @IsEnum(TipoServicioVehiculo, {
    message: 'El tipo de servicio debe ser: publico o privado'
  })
  tipoServicio?: TipoServicioVehiculo;

  @IsOptional()
  @IsString()
  @Length(1, 100, { message: 'El uso del vehículo capturado debe tener entre 1 y 100 caracteres' })
  usoVehiculoCapturado?: string;

  @IsOptional()
  @IsInt({ message: 'El ID de marca debe ser un número entero' })
  @IsPositive({ message: 'El ID de marca debe ser positivo' })
  idMarcaNormalizada?: number;

  @IsOptional()
  @IsInt({ message: 'El ID de submarca debe ser un número entero' })
  @IsPositive({ message: 'El ID de submarca debe ser positivo' })
  idSubmarcaNormalizada?: number;

  @IsOptional()
  @IsInt({ message: 'El ID de modelo debe ser un número entero' })
  @IsPositive({ message: 'El ID de modelo debe ser positivo' })
  idModeloNormalizado?: number;

  @IsOptional()
  @IsInt({ message: 'El ID de año debe ser un número entero' })
  @IsPositive({ message: 'El ID de año debe ser positivo' })
  idAnioNormalizado?: number;

  @IsOptional()
  @IsInt({ message: 'El ID de color debe ser un número entero' })
  @IsPositive({ message: 'El ID de color debe ser positivo' })
  idColorNormalizado?: number;

  @IsOptional()
  @IsInt({ message: 'El ID de tipo de vehículo debe ser un número entero' })
  @IsPositive({ message: 'El ID de tipo de vehículo debe ser positivo' })
  idTipoVehiculoNormalizado?: number;

  @IsOptional()
  @IsInt({ message: 'El ID de uso de vehículo debe ser un número entero' })
  @IsPositive({ message: 'El ID de uso de vehículo debe ser positivo' })
  idUsoVehiculoNormalizado?: number;

  @IsOptional()
  @IsInt({ message: 'El ID de estado de expedición debe ser un número entero' })
  @IsPositive({ message: 'El ID de estado de expedición debe ser positivo' })
  idEstadoExpedicion?: number;

  @IsOptional()
  @IsString()
  @Length(1, 200, { message: 'El propietario del vehículo debe tener entre 1 y 200 caracteres' })
  propietarioVehiculo?: string;

  @IsOptional()
  @IsString()
  @IsIn(['pendiente', 'normalizado', 'sin_coincidencia'], {
    message: 'El estado de normalización debe ser: pendiente, normalizado o sin_coincidencia'
  })
  estadoNormalizacion?: string = 'pendiente';

  @IsOptional()
  @IsString()
  observaciones?: string;

  @IsInt({ message: 'El ID de usuario creación debe ser un número entero' })
  @IsPositive({ message: 'El ID de usuario creación debe ser positivo' })
  idUsuarioCreacion: number;

  @IsOptional()
  @IsInt({ message: 'El ID de usuario última actualización debe ser un número entero' })
  @IsPositive({ message: 'El ID de usuario última actualización debe ser positivo' })
  idUsuarioUltimaActualizacion?: number;
}
