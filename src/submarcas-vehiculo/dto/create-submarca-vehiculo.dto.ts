export class CreateSubmarcaVehiculoDto {
	idMarca: number;
	codigo: string;
	nombre: string;
	activo?: boolean;
	fechaCreacion?: Date;
	fechaUltimaActualizacion?: Date;
	idUsuarioCreacion: number;
	idUsuarioUltimaActualizacion?: number;
}
