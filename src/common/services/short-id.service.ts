import { Injectable } from '@nestjs/common';
import { ulid } from 'ulid';

@Injectable()
export class ShortIdService {
  // Base62 charset para encoding compacto - SOLO MAYÚSCULAS para mejor legibilidad
  private readonly base62chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  
  /**
   * Codifica un número a Base62 (usando solo mayúsculas)
   * @param num - Número a codificar (number o bigint)
   * @returns String en Base62 con mayúsculas
   */
  private encodeBase62(num: number | bigint): string {
    let result = '';
    let n = BigInt(num);
    const base = BigInt(this.base62chars.length);
    
    while (n > 0n) {
      result = this.base62chars[Number(n % base)] + result;
      n = n / base;
    }
    return result || '0';
  }
  
  /**
   * Genera un folio compacto y único basado en timestamp y deviceId
   * @param deviceUniqueId - ID único del dispositivo/terminal (opcional)
   * @returns Folio compacto (aproximadamente 9-11 caracteres)
   */
  async generateCompactedFolio(deviceUniqueId?: string): Promise<string> {
    const timestamp = Date.now();
    
    // Si no se proporciona deviceId, usar un ULID parcial
    const deviceId = deviceUniqueId || ulid();
    
    // Tomar los últimos 5 caracteres alfanuméricos del deviceId
    const last5 = deviceId.replace(/[^a-zA-Z0-9]/g, '').slice(-5);
    
    // Convertir cada carácter a su código ASCII y concatenar
    const numericFragment = [...last5].map(c => c.charCodeAt(0)).join('');
    
    // Combinar timestamp con fragmento numérico (tomar solo primeros 4 dígitos del fragmento)
    const full = BigInt(`${timestamp}${numericFragment.slice(0, 4)}`);
    
    return this.encodeBase62(full); // resultado compacto y único
  }

  /**
   * Genera un folio corto para infracciones sin guiones
   * Formato: 9-11 caracteres alfanuméricos
   * @param deviceId - ID del dispositivo/terminal (opcional)
   * @returns Folio único y corto
   */
  async generateFolioInfraccion(deviceId?: string): Promise<string> {
    return this.generateCompactedFolio(deviceId);
  }

  /**
   * Genera un folio con prefijo personalizado
   * @param prefix - Prefijo opcional (ej: 'INF', 'PAG', etc)
   * @param deviceId - ID del dispositivo/terminal (opcional)
   * @returns Folio con prefijo
   */
  async generateFolioWithPrefix(prefix?: string, deviceId?: string): Promise<string> {
    const shortFolio = await this.generateCompactedFolio(deviceId);
    return prefix ? `${prefix}${shortFolio}` : shortFolio;
  }

  /**
   * MÉTODO LEGACY: Genera un ID basado en ULID convertido a Base62
   * @deprecated Usar generateCompactedFolio en su lugar
   * @returns String corto único (aproximadamente 10-16 caracteres)
   */
  generateShortId(): string {
    const ulidValue = ulid();
    return this.encodeBase62UlidLegacy(ulidValue);
  }
  
  /**
   * MÉTODO LEGACY: Convierte un ULID a Base62 para hacerlo más corto
   * @deprecated Método legacy, usar encodeBase62 en su lugar
   */
  private encodeBase62UlidLegacy(ulidStr: string): string {
    // Convertir ULID a BigInt usando el alfabeto Crockford's base32
    const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
    let num = 0n;
    
    for (const char of ulidStr) {
      num = num * 32n + BigInt(alphabet.indexOf(char));
    }
    
    return this.encodeBase62(num);
  }
}
