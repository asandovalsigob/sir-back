import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';

/**
 * Mapeo de prefijos de códigos por tabla de catálogos
 * Cada catálogo tiene un prefijo único de 2 letras
 * NOTA: Solo incluir tablas que necesiten códigos autogenerados
 */
export const CODIGO_PREFIJOS = {
  // Global Sistema
  empresas: 'EM',
  horarios: 'HR',

  // Catálogos operativos
  canales_registro: 'CR',
  categorias_evidencia: 'CE',
  objetos_retiro: 'OR',
  terminales: 'TM',
  yardas: 'YD',

  // Catálogos de vehículos
  marcas_vehiculo: 'MV',
  modelos_vehiculo: 'MD',
  colores_vehiculo: 'CV',
  tipos_vehiculo: 'TV',
  usos_vehiculo: 'UV',

  // Catálogos de adeudos
  conceptos_adeudo: 'CA',
  tipos_adeudo: 'TA',
  fundamentos_legales: 'FL',

  // Descuentos
  descuentos: 'DS',

  // Cajas
  cajas: 'CJ',

  // Métodos de pago
  metodos_pago: 'MP',

} as const;

@Injectable()
export class CodigoGeneratorService {
  constructor(private prisma: PrismaService) { }

  /**
   * Genera un código único con formato: XX00001
   * @param tabla - Nombre de la tabla en la base de datos
   * @returns Promise<string> - Código generado (ej: EM00001)
   * @throws Error si la tabla no tiene prefijo configurado
   */
  async generarCodigo(tabla: keyof typeof CODIGO_PREFIJOS): Promise<string> {
    const prefijo = CODIGO_PREFIJOS[tabla];

    if (!prefijo) {
      throw new Error(`No existe prefijo configurado para la tabla: ${tabla}`);
    }

    // Obtener el último código usado en la tabla
    const ultimoCodigo = await this.obtenerUltimoCodigo(tabla, prefijo);

    // Extraer el número consecutivo del último código
    let consecutivo = 1;
    if (ultimoCodigo) {
      const numeroStr = ultimoCodigo.replace(prefijo, '');
      consecutivo = parseInt(numeroStr, 10) + 1;
    }

    // Formatear el código con padding de 5 dígitos
    const codigoGenerado = `${prefijo}${consecutivo.toString().padStart(5, '0')}`;

    return codigoGenerado;
  }

  /**
   * Obtiene el último código usado en una tabla específica
   * @param tabla - Nombre de la tabla
   * @param prefijo - Prefijo del código (ej: EM)
   * @returns Promise<string | null> - Último código o null si no hay registros
   */
  private async obtenerUltimoCodigo(
    tabla: keyof typeof CODIGO_PREFIJOS,
    prefijo: string
  ): Promise<string | null> {
    try {
      // Query dinámico según la tabla
      const resultado = await (this.prisma[tabla] as any).findFirst({
        where: {
          codigo: {
            startsWith: prefijo,
          },
        },
        orderBy: {
          codigo: 'desc',
        },
        select: {
          codigo: true,
        },
      });

      return resultado?.codigo || null;
    } catch (error) {
      // Si la tabla no existe o hay error, retornar null para empezar desde 1
      console.error(`Error obteniendo último código de ${tabla}:`, error);
      return null;
    }
  }

  /**
   * Verifica si un código ya existe en la tabla
   * @param tabla - Nombre de la tabla
   * @param codigo - Código a verificar
   * @returns Promise<boolean> - true si existe, false si no
   */
  async codigoExiste(tabla: keyof typeof CODIGO_PREFIJOS, codigo: string): Promise<boolean> {
    try {
      const resultado = await (this.prisma[tabla] as any).findUnique({
        where: { codigo },
      });
      return !!resultado;
    } catch (error) {
      console.error(`Error verificando existencia de código en ${tabla}:`, error);
      return false;
    }
  }
}
