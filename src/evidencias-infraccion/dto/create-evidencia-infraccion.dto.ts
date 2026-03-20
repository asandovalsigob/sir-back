export class CreateEvidenciaInfraccionDto {
  idInfraccion: number;
  tipoEvidencia?: string;
  urlArchivo: string;
  urlThumbnail?: string;
  nombreArchivo: string;
  tamanoBytes?: bigint;
  formatoArchivo?: string;
  anchoPixeles?: number;
  altoPixeles?: number;
  idCategoriaEvidencia?: number;
  descripcion?: string;
  ordenVisualizacion?: number;
  fechaCaptura?: Date;
  dispositivoCaptura?: string;
  estadoRevision?: string;
  motivoRechazo?: string;
  fechaRevision?: Date;
  idUsuarioRevision?: number;
  hashArchivo?: string;
  esOriginal?: boolean;
  idEvidenciaOriginal?: number;
  latitudExif?: number;
  longitudExif?: number;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion?: number;
}
