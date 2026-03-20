export interface DashboardKpis {
  infraccionesHoy: number;
  ingresosHoy: number;
  oficialesActivos: number;
  totalInfraccionesHoy: number;
}

export interface InfraccionPorHora {
  hora: string;
  count: number;
}

export interface InfraccionPorDia {
  date: string;
  count: number;
}

export interface InfraccionPorTipo {
  name: string;
  value: number;
}

export interface InfraccionPorOficial {
  nombre: string;
  count: number;
}

export interface EstadisticasDirecciones {
  total: number;
  porcentajeConCoordenadas: number;
  sinCoordenadas: number;
}

export interface UltimaInfraccionDashboard {
  idInfraccion: number;
  folio: string;
  folioBoleta: string | null;
  fechaHora: Date;
  montoInfraccion: number;
  observacionesGenerales: string | null;
  idOficial: number;
  idDireccionInfraccion: number | null;
  idContribuyente: number | null;
  idInfractorNoRegistrado: number | null;
  idTipoInfraccion: number;
  idEstado: number;
  tieneMalComportamiento: boolean;
  motivoMalComportamiento: string | null;
  tipoInfraccion: {
    idTipoInfraccion: number;
    codigo: string;
    nombre: string;
    descripcion: string | null;
  };
  contribuyentes: {
    idContribuyente: number;
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    rfc: string;
  } | null;
  infractores_no_registrados: {
    idInfractorNoRegistrado: number;
    nombreCompleto: string;
  } | null;
  estados_adeudo: {
    idEstado: number;
    nombre: string;
    descripcion: string | null;
  };
  direccion: {
    idDireccion: number;
    calle: string | null;
    numeroExterior: string | null;
    colonia: string | null;
    municipio: string | null;
    estado: string | null;
    codigoPostal: string | null;
    entreCalle1: string | null;
    entreCalle2: string | null;
    referencias: string | null;
    latitud: number | null;
    longitud: number | null;
  };
  oficial: {
    idOficial: number;
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno: string | null;
    numeroOficial: string;
  };
}

export interface InfraccionParaMapa {
  id: number;
  folio: string;
  fecha: Date;
  monto: number;
  tipo: string;
  direccion: {
    calle: string | null;
    numeroExterior: string | null;
    colonia: string | null;
    municipio: string | null;
    estado: string | null;
    codigoPostal: string | null;
    latitud: number;
    longitud: number;
  };
}

export interface DashboardData {
  kpis: DashboardKpis;
  infraccionesPorHora: InfraccionPorHora[];
  infraccionesPorDia: InfraccionPorDia[];
  infraccionesPorTipo: InfraccionPorTipo[];
  infraccionesPorOficial: InfraccionPorOficial[];
  estadisticasDirecciones: EstadisticasDirecciones;
  ultimasInfracciones: UltimaInfraccionDashboard[];
  infraccionesParaMapa: InfraccionParaMapa[];
}

export interface DashboardResponse {
  status: string;
  message: string;
  data: DashboardData;
}
