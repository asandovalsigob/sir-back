import { Injectable, HttpException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosResponse } from 'axios';
import { formatISO, addDays } from 'date-fns';
import * as https from 'https';
import { toZonedTime, format } from 'date-fns-tz';
import { InfraccionTransactionDto } from './dto/infraccion-transaction.dto';
import { TransactionInformationDto } from './dto/transaction-information.dto';

// ✅ Importar dayjs y plugins ANTES de usarlos
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { RegistroIngresoDto } from './dto/registro-ingreso.dto';

// ✅ Extender dayjs DESPUÉS de las importaciones
dayjs.extend(customParseFormat);
dayjs.extend(utc);
dayjs.extend(timezone);

@Injectable()
export class InfraccionesOaxacaService {
  private baseUrl = 'https://apifuncionario.migob.digital';
  private baseUrlDemo = 'https://978-api-dem.migob.digital';

  constructor(private readonly httpService: HttpService) { }

  async obtenerTokenLogin(usarDemo: boolean = false): Promise<string> {
    const payload = {
      email: 'pagoenlinea@oaxaca.com.mx',
      password: 'Sistema.25',
    };

    const httpsAgent = new https.Agent({ rejectUnauthorized: false });
    const url = usarDemo ? this.baseUrlDemo : this.baseUrl;

    const res = await firstValueFrom(
      this.httpService.post(`${url}/usuarios/login/`, payload, {
        validateStatus: () => true,
        httpsAgent,
      }),
    );

    if (res.status !== 200) {
      throw new HttpException('No se pudo autenticar', 401);
    }

    return res.data.access;
  }

  async obtenerInfraccion(padron_id: number, usarDemo: boolean = false): Promise<string> {
    const payload = {
      padron_id: padron_id,
      padron: 19,
    };
    const token = await this.obtenerTokenLogin(usarDemo);
    const headers = { Authorization: `Bearer ${token}` };
    const httpsAgent = new https.Agent({ rejectUnauthorized: false });
    const url = usarDemo ? this.baseUrlDemo : this.baseUrl;

    const res = await firstValueFrom(
      this.httpService.post(
        `${url}/recaudacion/consulta-caja/padron/ `,
        payload,
        { headers, httpsAgent },
      ),
    );

    if (res.status !== 200) {
      throw new HttpException('No se pudo obtener la infracción', 401);
    }

    return res.data;
  }

  async registrarInfraccion(data: any, usarDemo: boolean = false) {
    try {
      const resultado_final = {
        jsonOriginal: data,
        respuestas: {
          infraccion: null,
          direccion: null,
          cargos: [] as any[],
          conceptos: [] as any[],
        },
      };

      // Paso 1: Construir y enviar la infracción
      const infraccionPayload = this.construirInfraccionPayload(data);
      const token = await this.obtenerTokenLogin(usarDemo);
      const headers = { Authorization: `Bearer ${token}` };
      const httpsAgent = new https.Agent({ rejectUnauthorized: false });
      const url = usarDemo ? this.baseUrlDemo : this.baseUrl;
      const infraccionResp = await firstValueFrom(
        this.httpService.post(
          `${url}/recaudacion/infracciones/`,
          infraccionPayload,
          { headers, httpsAgent },
        ),
      );
      console.log('Respuesta');
      console.log(infraccionResp);

      if (infraccionResp.status !== 201) {
        throw new Error('Error al crear infracción');
      }

      const idInfraccion = infraccionResp.data.id;
      resultado_final.respuestas.infraccion = infraccionResp.data;

      // Paso 2: Dirección
      const direccionPayload = this.construirDireccionPayload(
        data.direccion_de_infraccion || {},
      );
      const direccionResp = await firstValueFrom(
        this.httpService.patch(
          `${url}/recaudacion/infracciones/${idInfraccion}`,
          direccionPayload,
          { headers, httpsAgent },
        ),
      );

      if (direccionResp.status !== 200) {
        throw new Error('Error al agregar dirección');
      }

      resultado_final.respuestas.direccion = direccionResp.data;

      // Paso 3 y 4: Cargos
      const cargosPayload = this.construirCargosPayload(data, idInfraccion);
      resultado_final.respuestas.cargos = cargosPayload;

      const cargosRespuestas: any[] = [];

      for (const cargo of cargosPayload) {
        const cargoResp = await firstValueFrom(
          this.httpService.post(
            `${url}/recaudacion/generar-cargos/`,
            cargo,
            { headers, httpsAgent },
          ),
        );

        if (cargoResp.status !== 200) {
          throw new Error('Error al generar cargo');
        }

        const cargoData = cargoResp.data;
        if (Array.isArray(cargoData)) {
          cargoData.forEach((r) =>
            cargosRespuestas.push({ payload: cargo, respuesta: r }),
          );
        } else {
          cargosRespuestas.push({ payload: cargo, respuesta: cargoData });
        }
      }

      // Paso 5 y 6: Conceptos
      const conceptosPayload = this.construirConceptosDesdeCargos(
        cargosRespuestas,
        idInfraccion,
      );
      const conceptosRespuestas = await this.registrarConceptos(
        this.httpService,
        conceptosPayload,
        headers,
        usarDemo,
      );

      resultado_final.respuestas.conceptos = conceptosRespuestas;

      const infoInfraccion = await this.obtenerInfraccion(idInfraccion, usarDemo);

      return {
        mensaje: 'Infracción registrada con éxito',
        idInfraccion,
        data: resultado_final,
      };
    } catch (error) {
      console.error('🔴 Error interno:', error);
      throw new HttpException(`Error interno: ${error.message}`, 500);
    }
  }

  async registrarInfraccionDemo(data: any, usarDemo: boolean = false) {
    try {
      const resultado_final = {
        jsonOriginal: data,
        respuestas: {
          infraccion: null,
          direccion: null,
          cargos: [] as any[],
          conceptos: [] as any[],
        },
      };

      // Paso 1: Construir y enviar la infracción
      const infraccionPayload = this.construirInfraccionPayload(data);

      const token = await this.obtenerTokenLogin(usarDemo);
      const headers = { Authorization: `Bearer ${token}` };
      const httpsAgent = new https.Agent({ rejectUnauthorized: false });
      const url = usarDemo ? this.baseUrlDemo : this.baseUrl;
      const infraccionResp = await firstValueFrom(
        this.httpService.post(
          `${url}/recaudacion/infracciones/`,
          infraccionPayload,
          { headers, httpsAgent },
        ),
      );

      if (infraccionResp.status !== 201) {
        throw new Error('Error al crear infracción');
      }

      const idInfraccion = infraccionResp.data.id;
      resultado_final.respuestas.infraccion = infraccionResp.data;

      // Paso 2: Dirección
      const direccionPayload = this.construirDireccionPayload(
        data.direccion_de_infraccion || {},
      );
      const direccionResp = await firstValueFrom(
        this.httpService.patch(
          `${url}/recaudacion/infracciones/${idInfraccion}`,
          direccionPayload,
          { headers, httpsAgent },
        ),
      );

      if (direccionResp.status !== 200) {
        throw new Error('Error al agregar dirección');
      }

      resultado_final.respuestas.direccion = direccionResp.data;

      // Paso 3 y 4: Cargos
      const cargosPayload = this.construirCargosPayload(data, idInfraccion);
      resultado_final.respuestas.cargos = cargosPayload;

      const cargosRespuestas: any[] = [];

      for (const cargo of cargosPayload) {
        const cargoResp = await firstValueFrom(
          this.httpService.post(
            `${url}/recaudacion/generar-cargos/`,
            cargo,
            { headers, httpsAgent },
          ),
        );

        if (cargoResp.status !== 200) {
          throw new Error('Error al generar cargo');
        }

        const cargoData = cargoResp.data;
        if (Array.isArray(cargoData)) {
          cargoData.forEach((r) =>
            cargosRespuestas.push({ payload: cargo, respuesta: r }),
          );
        } else {
          cargosRespuestas.push({ payload: cargo, respuesta: cargoData });
        }
      }

      // Paso 5 y 6: Conceptos
      const conceptosPayload = this.construirConceptosDesdeCargos(
        cargosRespuestas,
        idInfraccion,
      );
      const conceptosRespuestas = await this.registrarConceptos(
        this.httpService,
        conceptosPayload,
        headers,
        usarDemo,
      );

      resultado_final.respuestas.conceptos = conceptosRespuestas;

      const infoInfraccion = await this.obtenerInfraccion(idInfraccion, usarDemo);

      return {
        mensaje: 'Infracción registrada con éxito',
        idInfraccion,
        data: infoInfraccion,
      };
    } catch (error) {
      console.error('🔴 Error interno:', error);
      throw new HttpException(`Error interno: ${error.message}`, 500);
    }
  }

  private construirInfraccionPayload(data: any): any {
    // ✅ Usar dayjs para manejar zona horaria
    const mexicoTime = dayjs().tz('America/Mexico_City');

    // Elimina la 'Z' que fuerza interpretación UTC
    const momentoDeInfraccion = mexicoTime.format('YYYY-MM-DD HH:mm:ss');
    const horaCierreLicencia = mexicoTime.format('YYYY-MM-DD HH:mm:ss');

    console.log('🇲🇽 México Time:', mexicoTime.format());
    console.log('📝 Momento infracción:', momentoDeInfraccion);
    console.log('🔍 Offset México:', mexicoTime.format('Z')); // -06:00 o -05:00
    const esAnonimo = !(
      data.nombre ||
      data.apellido_paterno ||
      data.apellido_materno
    );

    return {
      folio: data.folio,
      folio_app: data.folio_app,
      es_infractor_anonimo: esAnonimo,
      momento_de_infraccion: momentoDeInfraccion,
      nombre_completo: data.nombre_completo,
      nombre: data.nombre,
      apellido_paterno: data.apellido_paterno,
      apellido_materno: data.apellido_materno,
      fecha_de_nacimiento: data.fecha_de_nacimiento,
      lugar_de_nacimiento: data.lugar_de_nacimiento,
      domicilio_del_infractor: data.domicilio_del_infractor,
      numero_de_licencia: data.numero_de_licencia,
      comentarios_sobre_el_infractor:
        data.comentarios_sobre_el_infractor || ' ',
      comentarios_generales: data.comentarios_generales,
      notificacion_infraccion: data.notificacion_infraccion,
      infraccion_peatonal: false,
      numero_de_placa: data.numero_de_placa,
      numero_de_permiso: data.numero_de_permiso,
      fecha_de_documento: data.fecha_de_documento,
      anio_de_permiso_de_placa: data.anio_de_permiso_de_placa,
      correo_infractor: data.correo_infractor,
      lada_infractor: data.lada_infractor,
      celular_infractor: data.celular_infractor,
      numero_de_serie: data.numero_de_serie,
      anio_de_modelo_vehicular: data.anio_de_modelo_vehicular,
      marca_del_vehiculo: data.marca_del_vehiculo,
      linea_del_vehiculo: data.linea_del_vehiculo,
      color_del_vehiculo: data.color_del_vehiculo,
      numero_economico: data.numero_economico,
      vigencia_licencia: data.vigencia_licencia,
      tipo_del_vehiculo: data.tipo_del_vehiculo,
      estado_procedencia_del_vehiculo: data.estado_procedencia_del_vehiculo,
      es_captura_directa_de_vehiculo: true,
      fundamento_legal_retiro_vehiculo: data.fundamento_legal_retiro_vehiculo,
      localidad_procedencia_vehiculo: data.localidad_procedencia_vehiculo,
      observaciones_del_vehiculo: data.observaciones_del_vehiculo,
      lugar_de_infraccion: data.lugar_de_infraccion,
      referencia_del_documento: data.referencia_del_documento,
      archivo_cancelacion: data.archivo_cancelacion,
      periodo_fiscal: data.periodo_fiscal || 12,
      estado_de_la_infraccion: data.estado_de_la_infraccion || 2,
      tipo_de_infractor: data.tipo_de_infractor,
      contribuyente: data.contribuyente,
      ciudadano: data.ciudadano,
      genero: data.genero,
      direccion_del_infractor: data.direccion_del_infractor,
      direccion_de_infraccion: data.direccion_de_infraccion,
      padron_content_type: data.padron_content_type,
      padron_object_id: data.padron_object_id,
      padron: data.padron,
      permiso_de_tipo_de_placa: data.permiso_de_tipo_de_placa,
      sector_de_infraccion: data.sector_de_infraccion,
      agente: data.agente,
      unidad_policiaca: data.unidad_policiaca,
      clasificacion_de_licencia: data.clasificacion_de_licencia,
      grua: data.grua,
      yarda: data.yarda,
      hora_cierre_licencia: data.hora_cierre_licencia || horaCierreLicencia,
      tipo_de_vehiculo: data.tipo_de_vehiculo,
      clase_de_vehiculo: data.clase_de_vehiculo,
      uso_del_vehiculo: data.uso_del_vehiculo,
      tipo_de_documento_de_garantia: data.tipo_de_documento_de_garantia,
      tipo_identificacion: data.tipo_identificacion,
      razon_de_cancelacion: data.razon_de_cancelacion,
      usuario_cancelo_infraccion: data.usuario_cancelo_infraccion,
      nombre_completo_propietario: data.nombre_completo_propietario,
      clase_de_servicio: data.clase_de_servicio,
      estados_globales: data.estados_globales || 1,
      alerta: data.alerta,
    };
  }

  private construirDireccionPayload(data: any): any {
    return {
      codigo_postal: parseInt(data?.codigo_postal || '0', 10),
      pais: 152,
      estado: data.estado || '',
      municipio: data.municipio || '',
      tipo_de_vialidad: data.tipo_de_vialidad || 5,
      calle_principal: data.calle_principal || '',
      numero_exterior: data.numero_exterior || '',
      numero_interior: data.numero_interior || null,
      tipo_de_vialidad_entre: data.tipo_de_vialidad_entre || null,
      entre_calle: data.entre_calle || null,
      tipo_de_vialidad_y_calle: data.tipo_de_vialidad_y_calle || null,
      y_calle: data.y_calle || null,
      descripcion_de_la_ubicacion: data.descripcion_de_la_ubicacion || null,
      cp_texto: data.cp_texto || null,
      colonia_texto: data.colonia_texto || null,
      municipio_texto: data.municipio_texto || null,
      estado_texto: data.estado_texto || null,
      agencia: data.agencia || null,
      longitud: parseFloat(data.longitud || 0),
      latitud: parseFloat(data.latitud || 0),
    };
  }

  private construirCargosPayload(data: any, idInfraccion: number): any[] {
    const cargos: any[] = data?.cargos || [];

    return cargos.map((c) => {
      const tipoDeCargo = parseInt(c.cargo);

      // Validar que el cargo sea un número válido
      if (isNaN(tipoDeCargo)) {
        throw new Error(`Cargo inválido: ${c.cargo}`);
      }

      return {
        padron: 19, // Sin valor por defecto
        padron_id: idInfraccion,
        importe: String(c.importe_total), // Sin valor por defecto
        tipo_de_cargo: tipoDeCargo,
        descripcion: c.descripcion || '',
        tramite: c.tramite || null,
        clave_de_tipo_de_concepto: c.clave_de_tipo_de_concepto,
        tipo_de_concepto_de_infraccion: c.tipo_de_concepto_de_infraccion,
      };
    });
  }

  private async generarCargosYObtenerRespuestas(
    client: HttpService,
    cargosData: any[],
    headers: any,
    usarDemo: boolean = false,
  ): Promise<any[]> {
    const respuestas: any[] = [];
    const url = usarDemo ? this.baseUrlDemo : this.baseUrl;

    for (const cargo of cargosData) {
      const resp = await firstValueFrom(
        this.httpService.post(`${url}/recaudacion/infracciones/`, cargo, { headers }),
      );

      if (resp.status !== 201) {
        throw new Error('Error al crear infracción');
      }

      const resultado = resp.data; // ya puedes usar data como JSON

      if (Array.isArray(resultado)) {
        resultado.forEach((r) =>
          respuestas.push({ payload: cargo, respuesta: r }),
        );
      } else {
        respuestas.push({ payload: cargo, respuesta: resultado });
      }
    }

    return respuestas;
  }

  private construirConceptosDesdeCargos(
    respuestas: any[],
    idInfraccion: number,
  ): any[] {
    return respuestas.map((cargo) => {
      const original = cargo.payload;
      const generado = cargo.respuesta;

      return {
        importe: String(generado?.importe || '0.0'),
        infraccion: idInfraccion,
        clave_de_tipo_de_concepto: String(original?.clave_de_tipo_de_concepto), // ✅ Sin valor por defecto
        descripcion_de_tipo_de_concepto: generado?.descripcion,
        tipo_de_concepto_de_infraccion: parseInt(
          original?.tipo_de_concepto_de_infraccion,
        ), // ✅ Sin valor por defecto
        periodo_fiscal: generado?.tipo_de_cargo?.periodo_fiscal?.id || 12,
        moneda: generado?.moneda || 4,
        cargo: generado?.id,
      };
    });
  }

  private async registrarConceptos(
    client: HttpService,
    conceptos: any[],
    headers: any,
    usarDemo: boolean = false,
  ): Promise<any[]> {
    const respuestas: any[] = [];
    const httpsAgent = new https.Agent({ rejectUnauthorized: false });
    const url = usarDemo ? this.baseUrlDemo : this.baseUrl;

    for (const concepto of conceptos) {
      const resp = await firstValueFrom(
        this.httpService.post(
          `${url}/recaudacion/conceptos-de-infracciones/`,
          concepto, // ✅ este es el body, no va como { json: concepto }
          { headers, httpsAgent }, // ✅ se pasa en el tercer argumento
        ),
      );

      if (resp.status !== 201) {
        throw new Error('Error al registrar concepto');
      }

      const resultado = resp.data;

      if (Array.isArray(resultado)) {
        for (const r of resultado) {
          respuestas.push({ payload: concepto, respuesta: r });
        }
      } else {
        respuestas.push({ payload: concepto, respuesta: resultado });
      }
    }

    return respuestas;
  }

async impactarPagos(data: InfraccionTransactionDto, usarDemo: boolean = false): Promise<any[]> {
    console.log("\n🚀 ========================================");
    console.log("🚀 === INICIANDO PROCESO DE IMPACTAR PAGOS ===");
    console.log("🚀 ========================================");
    console.log("📥 Data recibida completa:", JSON.stringify(data, null, 2));
    console.log("📊 Total de transacciones a procesar:", data.transaction_information?.length || 0);
    console.log("🆔 Infracción ID:", data.infraccionID);
    console.log("💰 Importe sin redondeo:", data.importe_sin_redondeo);

    const resultados: any[] = [];
    let payloadG;
    const url = usarDemo ? this.baseUrlDemo : this.baseUrl;

    for (let i = 0; i < data.transaction_information.length; i++) {
      const transaction = data.transaction_information[i];

      console.log(`\n\n┌─────────────────────────────────────────────┐`);
      console.log(`│ 🔄 PROCESANDO TRANSACCIÓN #${i + 1} de ${data.transaction_information.length}`);
      console.log(`└─────────────────────────────────────────────┘`);
      console.log("📋 Transacción completa:", JSON.stringify(transaction, null, 2));
      console.log("✅ Success status:", transaction.success);
      console.log("📝 Folio Number:", transaction.folioNumber);

      if (transaction.success === true) {
        try {
          console.log("\n🔨 === CONSTRUYENDO PAYLOAD ===");
          console.log("🔹 InfraccionID para payload:", data.infraccionID);
          console.log("🔹 Importe sin redondeo para payload:", data.importe_sin_redondeo);
          console.log("🔹 Transaction para payload:", transaction.folioNumber);

          const payload = await this.construirPayloadPago(
            transaction,
            data.infraccionID,
            data.importe_sin_redondeo,
            usarDemo,
          );

          console.log("\n✅ === PAYLOAD CONSTRUIDO EXITOSAMENTE ===");
          console.log("📦 Payload completo:");
          console.log(JSON.stringify(payload, null, 2));
          console.log("📏 Tamaño del payload:", JSON.stringify(payload).length, "bytes");

          // Validar estructura del payload
          console.log("\n🔍 === VALIDACIÓN DE ESTRUCTURA DEL PAYLOAD ===");
          console.log("📦 Tipo de payload:", typeof payload);
          console.log("📦 Es objeto:", typeof payload === 'object' && payload !== null);
          console.log("📦 Claves del payload:", Object.keys(payload));

          payloadG = payload;

          console.log("\n🔑 === OBTENIENDO TOKEN ===");
          const token = await this.obtenerTokenLogin(usarDemo);
          console.log("✅ Token obtenido:", token ? `${token.substring(0, 20)}...` : "❌ SIN TOKEN");

          if (!token) {
            throw new Error("No se pudo obtener el token de autenticación");
          }

          const headers = { Authorization: `Bearer ${token}` };
          console.log("📋 Headers preparados:", headers);

          const httpsAgent = new https.Agent({ rejectUnauthorized: false });
          console.log("🔐 HTTPS Agent configurado (rejectUnauthorized: false)");

          const urlCompleta = `${url}/recaudacion/recibos/`;
          console.log("\n🌐 === PREPARANDO REQUEST ===");
          console.log("🔹 URL completa:", urlCompleta);
          console.log("🔹 BaseURL:", url);
          console.log("🔹 Endpoint:", "/recaudacion/recibos/");
          console.log("🔹 Método: POST");
          console.log("🔹 Headers:", JSON.stringify(headers, null, 2));
          console.log("🔹 Body size:", JSON.stringify(payload).length, "bytes");
          console.log("⏰ Timestamp de envío:", new Date().toISOString());

          console.log("\n📤 === ENVIANDO REQUEST ===");
          console.log("🔹 PAYLOAD FINAL A ENVIAR:");
          console.log(JSON.stringify(payload, null, 2));

          const respuesta = await firstValueFrom(
            this.httpService.post(
              urlCompleta,
              payload,
              { headers, httpsAgent },
            ),
          );

          console.log("\n📥 === RESPUESTA RECIBIDA ===");
          console.log("⏰ Timestamp de respuesta:", new Date().toISOString());
          console.log("📊 Status Code:", respuesta.status);
          console.log("📊 Status Text:", respuesta.statusText);
          console.log("📋 Headers de respuesta:", JSON.stringify(respuesta.headers, null, 2));
          console.log("📦 Data completa:", JSON.stringify(respuesta.data, null, 2));
          console.log("📏 Tamaño de respuesta:", JSON.stringify(respuesta.data).length, "bytes");

          // Validar si la respuesta es un arreglo de errores
          console.log("\n🔍 === VALIDANDO TIPO DE RESPUESTA ===");
          console.log("¿Es array?:", Array.isArray(respuesta.data));
          if (Array.isArray(respuesta.data)) {
            console.log("Longitud del array:", respuesta.data.length);
            console.log("Tipo del primer elemento:", typeof respuesta.data[0]);
            console.log("Primer elemento:", respuesta.data[0]);
          }

          if (
            Array.isArray(respuesta.data) &&
            typeof respuesta.data[0] === 'string'
          ) {
            console.log("\n⚠️ === RESPUESTA ES ARRAY DE ERRORES ===");
            console.log("Errores encontrados:", respuesta.data);

            resultados.push({
              transaccion: transaction.folioNumber || 'N/A',
              error: true,
              mensaje: respuesta.data.join(', '),
              payload: payloadG,
            });
          } else {
            console.log("\n✅ === RESPUESTA EXITOSA ===");

            resultados.push({
              transaccion: transaction.folioNumber || 'N/A',
              resultado: respuesta.data,
            });
          }

          console.log("✅ Transacción procesada exitosamente");

        } catch (error) {
          console.error("\n❌ ========================================");
          console.error("❌ === ERROR AL PROCESAR TRANSACCIÓN ===");
          console.error("❌ ========================================");
          console.error(`❌ Folio: ${transaction.folioNumber}`);
          console.error("❌ Tipo de error:", error.constructor.name);
          console.error("❌ Mensaje de error:", error.message);
          console.error("❌ Stack trace:", error.stack);

          if (error.response) {
            console.error("\n📊 === DETALLES DE RESPUESTA DE ERROR ===");
            console.error("📊 Status:", error.response.status);
            console.error("📊 Status Text:", error.response.statusText);
            console.error("📊 Headers:", JSON.stringify(error.response.headers, null, 2));
            console.error("📦 Data:", JSON.stringify(error.response.data, null, 2));
            console.error("📏 Tamaño de error:", JSON.stringify(error.response.data).length, "bytes");

            // Si es un error 500, mostrar información adicional
            if (error.response.status === 500) {
              console.error("\n🔥 === ERROR 500 - ANÁLISIS DETALLADO ===");
              console.error("El servidor tuvo un error interno.");
              console.error("Revisa los logs del servidor para más detalles.");
              console.error("\n📦 Payload que causó el error 500:");
              console.error(JSON.stringify(payloadG, null, 2));
            }
          } else if (error.request) {
            console.error("\n🌐 === ERROR DE REQUEST (SIN RESPUESTA) ===");
            console.error("Request enviado pero sin respuesta del servidor");
            console.error("Posibles causas:");
            console.error("- Servidor caído o no disponible");
            console.error("- Timeout de conexión");
            console.error("- Problemas de red");
          } else {
            console.error("\n⚙️ === ERROR EN CONFIGURACIÓN ===");
            console.error("Error antes de enviar request");
            console.error("Posibles causas:");
            console.error("- Error en construcción del payload");
            console.error("- Error en obtención de token");
            console.error("- Error de validación de datos");
          }

          if (error.config) {
            console.error("\n⚙️ === CONFIGURACIÓN DEL REQUEST ===");
            console.error("URL:", error.config.url);
            console.error("Método:", error.config.method);
            console.error("Headers:", JSON.stringify(error.config.headers, null, 2));

            if (error.config.data) {
              try {
                const parsedData = typeof error.config.data === 'string'
                  ? JSON.parse(error.config.data)
                  : error.config.data;
                console.error("Data:", JSON.stringify(parsedData, null, 2));
              } catch (parseError) {
                console.error("Data (raw):", error.config.data);
              }
            } else {
              console.error("Data: N/A");
            }
          }

          console.error("\n📦 === PAYLOAD QUE CAUSÓ EL ERROR ===");
          console.error(JSON.stringify(payloadG, null, 2));

          resultados.push({
            code: error.response?.status || 'unknown',
            status: 'error',
            transaccion: transaction.folioNumber || 'N/A',
            error: true,
            mensaje: error.response?.data || error.message || 'Error desconocido',
            payload: payloadG,
          });
        }
      } else {
        console.log("\n⚠️ === TRANSACCIÓN NO EXITOSA ===");
        console.log("⚠️ Success status:", transaction.success);
        console.log("⚠️ Folio:", transaction.folioNumber);
        console.log("⚠️ Message:", transaction.message);
        console.log("⚠️ Transacción completa:", JSON.stringify(transaction, null, 2));

        resultados.push({
          code: 400,
          status: 'error transaction',
          transaccion: transaction.folioNumber || 'N/A',
          error: true,
          mensaje: transaction.message || 'Transacción no exitosa',
          payload: payloadG,
        });
      }
    }

    console.log("\n🏁 ========================================");
    console.log("🏁 === PROCESO COMPLETADO ===");
    console.log("🏁 ========================================");
    console.log("📊 Total de resultados:", resultados.length);
    console.log("✅ Exitosos:", resultados.filter(r => !r.error).length);
    console.log("❌ Con errores:", resultados.filter(r => r.error).length);
    console.log("\n📋 === RESUMEN DE RESULTADOS ===");
    console.log(JSON.stringify(resultados, null, 2));

    return resultados;
  }

  async construirPayloadPago(
    transaccion: TransactionInformationDto,
    infraccionID: number,
    importe_sin_redondeo: string,
    usarDemo: boolean = false,
  ) {
    // 1. Consultar la configuración de redondeo
    const token = await this.obtenerTokenLogin(usarDemo);
    const headers = { Authorization: `Bearer ${token}` };
    const httpsAgent = new https.Agent({ rejectUnauthorized: false });
    const url = usarDemo ? this.baseUrlDemo : this.baseUrl;

    const configuracionResp = await firstValueFrom(
      this.httpService.get(`${url}/catalogos/entidad-public/1/`, {
        headers,
        httpsAgent,
      }),
    );

    const configuracion = configuracionResp.data.configuracion;
    const utilizar_redondeo = configuracion.utilizar_redondeo ?? false;
    const tipo_de_redondeo = configuracion.tipo_de_redondeo ?? 1;

    const infoInfraccion = await this.obtenerInfraccion(infraccionID, usarDemo);
    const esDebito = transaccion.applicationLabel
      .toLowerCase()
      .includes('debito');

    const metodo = esDebito ? 4 : 18;

    // 🔸 Aplicamos redondeo al importe
    const importeOriginal = parseFloat(transaccion.authAmount);
    const importeRedondeado = this.redondearImporte(
      importeOriginal,
      tipo_de_redondeo,
      utilizar_redondeo,
    );

    const idBanco = await this.obtenerIdBanco(transaccion.bankName, usarDemo);
    const parsed =
      typeof infoInfraccion === 'string'
        ? JSON.parse(infoInfraccion)
        : infoInfraccion;
    const cargos = parsed?.[0]?.cargos || []; // o como lo estés recibiendo
    const ids = this.obtenerIdsDeCargos(cargos);

    const detalleCargos: any[] = [];

    for (const cargo of cargos) {
      if (cargo.descuentos_aplicables.length > 0) {
        detalleCargos.push(cargo.descuentos_aplicables);
      }
    }
    console.log("detalleCargos: ", detalleCargos);

    const idsDesc = this.obtenerIdsDeDescuentos(detalleCargos);

    const payload = {
      metodos_de_pago: [
        {
          metodo: metodo,
          importe: importeRedondeado,
          numero_de_cuenta: transaccion.cardNumber,
          banco: idBanco,
          fecha_de_autorizacion: this.convertirFechaTransaccion(
            transaccion.transDate,
          ),
          numero_de_transaccion: transaccion.rrnNumber,
        },
      ],
      padrones: [
        {
          cargos: ids,
          padron_id: infraccionID,
          tipo_de_padron: 19,
          observaciones: transaccion.message ?? '',
          importe: importeRedondeado,
          importe_sin_redondeo: parseFloat(String(importe_sin_redondeo)),
          referencia_de_pago: '',
          descuentos: idsDesc || [],
        },
      ],
      ciudadano: 1,
      json_bool: false,
    };

    return payload;
  }

  redondearHaciaArriba(valor: number): number {
    return Math.ceil(valor * 100) / 100;
  }

  normalizarTexto(texto: string): string {
    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // quitar acentos
      .toLowerCase()
      .replace(/\s+/g, ''); // quitar espacios
  }

  async obtenerIdBanco(nombreBanco: string, usarDemo: boolean = false): Promise<number | null> {
    try {
      const token = await this.obtenerTokenLogin(usarDemo);
      const headers = { Authorization: `Bearer ${token}` };
      const httpsAgent = new https.Agent({ rejectUnauthorized: false });
      const url = usarDemo ? this.baseUrlDemo : this.baseUrl;

      // Convertir Observable en Promise
      const respuesta = await firstValueFrom(
        this.httpService.get(`${url}/configuracion/bancos/`, {
          headers,
          httpsAgent,
        }),
      );

      const nombreBuscado = this.normalizarTexto(nombreBanco);
      const bancos = respuesta.data;
      const bancoEncontrado = bancos.find((banco: any) => {
        const nombreNormalizado = this.normalizarTexto(banco.nombre);
        return (
          nombreNormalizado.includes(nombreBuscado) ||
          nombreBuscado.includes(nombreNormalizado)
        );
      });

      if (bancoEncontrado) {
        return bancoEncontrado.id;
      }

      console.warn(`❗ Banco no encontrado para "${nombreBanco}"`);
      return null;
    } catch (error) {
      console.error('Error consultando el listado de bancos:', error);
      return null;
    }
  }

  parseTransDate(transDate: string): string {
    // Limpia y reemplaza el año corto (25) por el año completo (2025)
    const cleaned = transDate.trim().replace('.', ''); // "JUN." → "JUN"

    const parsed = dayjs(cleaned, 'MMM DD, YYYY HH:mm:ss');

    if (!parsed.isValid()) {
      console.warn(`❗ Fecha inválida: ${transDate}`);
      return '';
    }

    return parsed.format('YYYY-MM-DD');
  }

  obtenerIdsDeCargos(cargos: any[]): number[] {
    return cargos.map((cargo) => cargo.id);
  }

  obtenerIdsDeDescuentos(descuentos: any[]): number[] {
    if (!Array.isArray(descuentos)) return [];

    return descuentos
      .flat() // Aplana el arreglo de arrays de descuentos
      .filter((descuento) => descuento && descuento.id) // Solo elementos válidos con `id`
      .map((descuento) => descuento.id); // Extrae solo los IDs
  }

  convertirFechaTransaccion(fechaStr: string): string | null {
    const meses: Record<string, string> = {
      JAN: '01',
      FEB: '02',
      MAR: '03',
      APR: '04',
      MAY: '05',
      JUN: '06',
      JUL: '07',
      AUG: '08',
      SEP: '09',
      OCT: '10',
      NOV: '11',
      DEC: '12',
    };

    const cleaned = fechaStr.trim().replace('.', ''); // "JUN." → "JUN"

    // Limpiar espacios y formatear correctamente
    const partes = cleaned.trim().split(' ');

    if (partes.length < 4) {
      console.warn(`❗ Fecha inválida: ${fechaStr}`);
      return null;
    }

    const mes = meses[partes[0].toUpperCase()];
    const dia = partes[1].replace(',', '');
    const anio = `20${partes[2]}`; // Asume siempre 2000+

    if (!mes || isNaN(+dia) || isNaN(+anio)) {
      console.warn(`❗ Fecha inválida: ${fechaStr}`);
      return null;
    }

    return `${anio}-${mes}-${dia.padStart(2, '0')}`;
  }

  redondearImporte(
    valor: number,
    tipo_de_redondeo: number,
    utilizar_redondeo: boolean,
  ): number {
    const tiposDeRedondeos = {
      CONVENCIONAL: 1,
      SIEMPRE_A_PESO_SUPERIOR: 2,
      SIEMPRE_A_PESO_INFERIOR: 3,
    };

    const truncateNumber = (val: number): number => Number(val.toFixed(2));
    if (!utilizar_redondeo) return truncateNumber(valor);

    switch (tipo_de_redondeo) {
      case tiposDeRedondeos.CONVENCIONAL:
        return truncateNumber(
          valor - Math.floor(valor) < 0.5
            ? Math.floor(valor)
            : Math.ceil(valor),
        );
      case tiposDeRedondeos.SIEMPRE_A_PESO_SUPERIOR:
        return truncateNumber(Math.ceil(valor));
      case tiposDeRedondeos.SIEMPRE_A_PESO_INFERIOR:
        return truncateNumber(Math.floor(valor));
      default:
        return truncateNumber(valor);
    }
  }

  // ==========================================
  // MÉTODOS PARA REGISTRO DE INGRESOS
  // ==========================================

  /**
   * Registra un ingreso en el sistema externo y actualiza la infracción con el folio del recibo
   * @param data Datos del ingreso a registrar
   * @returns Respuesta del sistema con el folio generado y confirmación de actualización
   */
  async registrarIngresoYActualizarInfraccion(
    data: RegistroIngresoDto,
    usarDemo: boolean = false,
  ): Promise<any> {
    try {
      // Paso 1: Guardar el id_padron y eliminarlo del payload
      const idPadron = data.id_padron;

      // Crear una copia del objeto sin id_padron
      const { id_padron, ...payloadIngreso } = data;

      console.log('📤 Enviando ingreso al sistema externo...');
      console.log('Payload:', JSON.stringify(payloadIngreso, null, 2));

      // Paso 2: Enviar el ingreso al sistema externo
      const respuestaIngreso = await this.registrarIngreso(payloadIngreso);

      console.log('✅ Ingreso registrado exitosamente');
      console.log('Folio recibido:', respuestaIngreso.data.folio);

      // Paso 3: Actualizar la infracción con el folio del recibo
      console.log(`🔄 Actualizando infracción ${idPadron} con folio externo...`);

      const respuestaActualizacion = await this.actualizarFolioReciboExterno(
        idPadron,
        respuestaIngreso.data.folio,
        usarDemo,
      );

      console.log('✅ Infracción actualizada exitosamente');

      return {
        ingreso: respuestaIngreso,
        actualizacion: respuestaActualizacion,
      };
    } catch (error) {
      console.error('🔴 Error en registrarIngresoYActualizarInfraccion:', error);

      if (error.response) {
        console.error('Status:', error.response.status);
        console.error('Data:', error.response.data);
      }

      throw new HttpException(
        `Error al registrar ingreso: ${error.message}`,
        error.response?.status || 500,
      );
    }
  }

  /**
   * Registra un ingreso en el sistema externo
   * @param payload Datos del ingreso sin el id_padron
   * @returns Respuesta del sistema con el folio generado
   */
  private async registrarIngreso(payload: Omit<RegistroIngresoDto, 'id_padron'>): Promise<any> {
    try {
      const url = 'https://apingresos.salamanca.gob.mx/api/save/income';

      const respuesta = await firstValueFrom(
        this.httpService.post(url, payload, {
          validateStatus: () => true, // Aceptar todas las respuestas
        }),
      );

      if (respuesta.status !== 200 && respuesta.status !== 201) {
        throw new Error(
          `Error en el servicio de ingresos: ${JSON.stringify(respuesta.data)}`,
        );
      }

      return respuesta.data;
    } catch (error) {
      console.error('❌ Error al registrar ingreso:', error);
      throw error;
    }
  }

  /**
   * Actualiza el folio de recibo externo en una infracción
   * @param idPadron ID de la infracción a actualizar
   * @param folioReciboExterno Folio del recibo generado por el sistema externo
   * @returns Respuesta de la actualización
   */
  private async actualizarFolioReciboExterno(
    idPadron: number,
    folioReciboExterno: string,
    usarDemo: boolean = false,
  ): Promise<any> {
    try {
      const token = await this.obtenerTokenLogin(usarDemo);
      const headers = { Authorization: `Bearer ${token}` };
      const httpsAgent = new https.Agent({ rejectUnauthorized: false });
      const url = usarDemo ? this.baseUrlDemo : this.baseUrl;

      const payload = {
        folio_recibo_externo: folioReciboExterno,
      };

      console.log(`🔧 PATCH a: ${url}/recaudacion/infracciones/${idPadron}`);
      console.log('Payload:', payload);

      const respuesta = await firstValueFrom(
        this.httpService.patch(
          `${url}/recaudacion/infracciones/${idPadron}`,
          payload,
          { headers, httpsAgent },
        ),
      );

      if (respuesta.status !== 200) {
        throw new Error(
          `Error al actualizar infracción: ${JSON.stringify(respuesta.data)}`,
        );
      }

      return respuesta.data;
    } catch (error) {
      console.error('❌ Error al actualizar folio de recibo externo:', error);
      throw error;
    }
  }
}
