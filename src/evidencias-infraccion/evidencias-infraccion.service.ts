import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { StorageService } from '../storage/storage.service';
import { UpdateEvidenciaInfraccionDto } from './dto/update-evidencia-infraccion.dto';

@Injectable()
export class EvidenciasInfraccionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
  ) { }

  async create(
    idInfraccion: number,
    file: Express.Multer.File,
    userId: number,
    idCategoriaEvidencia?: number,
    ordenVisualizacion: number = 1,
  ) {
    // Validar que la infracción existe
    const infraccion = await this.prisma.infracciones.findUnique({
      where: { idInfraccion },
    });

    if (!infraccion) {
      throw new NotFoundException(`Infracción con ID ${idInfraccion} no encontrada`);
    }

    // Subir archivo a S3 con thumbnail
    const uploadResult = await this.storageService.uploadFile(
      file,
      `evidencias-infracciones/${idInfraccion}`,
      false, // Para no generar thumbnail (no tiene caso en bucket privado)
      userId,
    );

    // Extraer GPS de EXIF si existe
    const exifData = uploadResult.metadata?.exifData;
    const latitudExif = exifData?.gps?.latitude || null;
    const longitudExif = exifData?.gps?.longitude || null;
    const fechaCaptura = exifData?.dateTime || null;
    const dispositivoCaptura =
      exifData?.make && exifData?.model
        ? `${exifData.make} ${exifData.model}`
        : null;

    // Crear registro en BD
    const evidencia = await this.prisma.evidencias_infraccion.create({
      data: {
        idInfraccion,
        urlArchivo: uploadResult.url,
        urlThumbnail: uploadResult.thumbnailUrl,
        nombreArchivo: file.originalname,
        tamanoBytes: BigInt(file.size),
        formatoArchivo: file.mimetype.split('/')[1] || null,
        hashArchivo: uploadResult.hash,
        idCategoriaEvidencia,
        ordenVisualizacion,
        latitudExif,
        longitudExif,
        fechaCaptura,
        dispositivoCaptura,
        idUsuarioCreacion: userId,
        esOriginal: true,
      },
      include: {
        infracciones: {
          select: {
            idInfraccion: true,
            folioBoleta: true,
            folio: true,
          },
        },
        categorias_evidencia: {
          select: {
            idCategoriaEvidencia: true,
            codigo: true,
            nombre: true,
          },
        },
      },
    });

    // Convertir BigInt a string para serialización JSON
    return {
      ...evidencia,
      tamanoBytes: evidencia.tamanoBytes?.toString() || null,
    };
  }

  async findAll() {
    const evidencias = await this.prisma.evidencias_infraccion.findMany({
      orderBy: [
        { fechaRegistro: 'desc' },
      ],
      include: {
        infracciones: {
          select: {
            idInfraccion: true,
            folioBoleta: true,
            folio: true,
          },
        },
        categorias_evidencia: {
          select: {
            idCategoriaEvidencia: true,
            codigo: true,
            nombre: true,
          },
        },
      },
    });

    return evidencias.map((e) => ({
      ...e,
      tamanoBytes: e.tamanoBytes?.toString() || null,
    }));
  }

  async findByInfraccion(idInfraccion: number) {
    const evidencias = await this.prisma.evidencias_infraccion.findMany({
      where: { idInfraccion },
      orderBy: { ordenVisualizacion: 'asc' },
      include: {
        infracciones: {
          select: {
            idInfraccion: true,
            folioBoleta: true,
            folio: true,
          },
        },
        categorias_evidencia: {
          select: {
            idCategoriaEvidencia: true,
            codigo: true,
            nombre: true,
          },
        },
      },
    });

    return evidencias.map((e) => ({
      ...e,
      tamanoBytes: e.tamanoBytes?.toString() || null,
    }));
  }

  async findOne(id: number) {
    const evidencia = await this.prisma.evidencias_infraccion.findUnique({
      where: { idEvidencia: id },
      include: {
        infracciones: {
          select: {
            idInfraccion: true,
            folioBoleta: true,
            folio: true,
          },
        },
        categorias_evidencia: {
          select: {
            idCategoriaEvidencia: true,
            codigo: true,
            nombre: true,
            esPublico: true,
          },
        },
      },
    });

    if (!evidencia) {
      throw new NotFoundException(`Evidencia con ID ${id} no encontrada`);
    }

    return {
      ...evidencia,
      tamanoBytes: evidencia.tamanoBytes?.toString() || null,
    };
  }

  async getSignedUrl(idEvidencia: number, expiresIn: number = 3600) {
    const evidencia = await this.prisma.evidencias_infraccion.findUnique({
      where: { idEvidencia },
    });

    if (!evidencia) {
      throw new NotFoundException(`Evidencia con ID ${idEvidencia} no encontrada`);
    }

    // Extraer key del URL (formato: endpoint/bucket/key)
    const url = new URL(evidencia.urlArchivo);
    const pathParts = url.pathname.split('/');
    const key = pathParts.slice(2).join('/');

    const signedUrl = await this.storageService.getSignedUrl(key, expiresIn);

    return {
      evidencia: {
        ...evidencia,
        tamanoBytes: evidencia.tamanoBytes?.toString() || null,
      },
      signedUrl,
      expiresIn,
    };
  }

  /**
   * Actualizar metadatos de evidencia (no se puede cambiar el archivo)
   */
  async update(
    id: number,
    updateDto: UpdateEvidenciaInfraccionDto,
    userId: number,
  ) {
    const evidencia = await this.prisma.evidencias_infraccion.findUnique({
      where: { idEvidencia: id },
    });

    if (!evidencia) {
      throw new NotFoundException(`Evidencia con ID ${id} no encontrada`);
    }

    const evidenciaActualizada = await this.prisma.evidencias_infraccion.update({
      where: { idEvidencia: id },
      data: {
        ...updateDto,
        idUsuarioUltimaActualizacion: userId,
        fechaUltimaActualizacion: new Date(),
      },
      include: {
        infracciones: {
          select: {
            idInfraccion: true,
            folioBoleta: true,
            folio: true,
          },
        },
        categorias_evidencia: {
          select: {
            idCategoriaEvidencia: true,
            codigo: true,
            nombre: true,
          },
        },
      },
    });

    return {
      ...evidenciaActualizada,
      tamanoBytes: evidenciaActualizada.tamanoBytes?.toString() || null,
    };
  }

  /**
   * Eliminar evidencia (archivo de S3 + registro en BD)
   */
  async remove(id: number) {
    const evidencia = await this.prisma.evidencias_infraccion.findUnique({
      where: { idEvidencia: id },
    });

    if (!evidencia) {
      throw new NotFoundException(`Evidencia con ID ${id} no encontrada`);
    }

    // Extraer key del URL
    const url = new URL(evidencia.urlArchivo);
    const pathParts = url.pathname.split('/');
    const key = pathParts.slice(2).join('/');

    // Eliminar archivo de S3
    await this.storageService.deleteFile(key);

    // Eliminar thumbnail si existe
    if (evidencia.urlThumbnail) {
      const thumbnailUrl = new URL(evidencia.urlThumbnail);
      const thumbnailPathParts = thumbnailUrl.pathname.split('/');
      const thumbnailKey = thumbnailPathParts.slice(2).join('/');
      await this.storageService.deleteFile(thumbnailKey);
    }

    // Eliminar registro de BD
    const evidenciaEliminada = await this.prisma.evidencias_infraccion.delete({
      where: { idEvidencia: id },
    });

    return {
      ...evidenciaEliminada,
      tamanoBytes: evidenciaEliminada.tamanoBytes?.toString() || null,
    };
  }
}
