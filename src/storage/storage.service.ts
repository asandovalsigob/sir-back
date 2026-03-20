import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import sharp from 'sharp';
import * as crypto from 'crypto';
import * as ExifParser from 'exif-parser';
import {
  FileUploadResult,
  S3Config,
} from './interfaces/file-upload.interface';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3Client: S3Client;
  private readonly s3Config: S3Config;
  private readonly maxFileSize: number;
  private readonly allowedMimeTypes: string[];

  constructor(private configService: ConfigService) {
    // Configuración S3
    this.s3Config = {
      endpoint: this.configService.get<string>('S3_ENDPOINT') || '',
      region: this.configService.get<string>('S3_REGION') || '',
      bucket: this.configService.get<string>('S3_BUCKET_NAME') || '',
      accessKeyId: this.configService.get<string>('S3_ACCESS_KEY_ID') || '',
      secretAccessKey: this.configService.get<string>('S3_SECRET_ACCESS_KEY') || '',
    };

    // Validar configuración
    if (
      !this.s3Config.endpoint ||
      !this.s3Config.region ||
      !this.s3Config.bucket ||
      !this.s3Config.accessKeyId ||
      !this.s3Config.secretAccessKey
    ) {
      throw new Error(
        'Configuración de S3 incompleta. Verifica las variables de entorno.',
      );
    }

    // Inicializar cliente S3
    this.s3Client = new S3Client({
      endpoint: this.s3Config.endpoint,
      region: this.s3Config.region,
      credentials: {
        accessKeyId: this.s3Config.accessKeyId,
        secretAccessKey: this.s3Config.secretAccessKey,
      },
      forcePathStyle: true, // Necesario para S3-compatible services como Railway
    });

    // Configuración de archivos
    this.maxFileSize =
      this.configService.get<number>('MAX_FILE_SIZE') || 52428800; // 50MB por defecto
    this.allowedMimeTypes =
      this.configService
        .get<string>('ALLOWED_FILE_TYPES')
        ?.split(',')
        .map((type) => type.trim()) || [
        'image/jpeg',
        'image/png',
        'image/jpg',
        'image/heic',
        'application/pdf',
      ];

    this.logger.log('StorageService inicializado correctamente');
    this.logger.log(`Bucket: ${this.s3Config.bucket}`);
    this.logger.log(`Region: ${this.s3Config.region}`);
  }

  // Sube un archivo al bucket S3
  async uploadFile(
    file: Express.Multer.File,
    folder: string = 'uploads',
    generateThumbnail: boolean = false,
    userId?: number,
  ): Promise<FileUploadResult> {
    try {
      // Validar archivo
      this.validateFile(file);

      // Generar hash del archivo
      const hash = this.generateHash(file.buffer);

      // Generar nombre único
      const timestamp = Date.now();
      const randomString = crypto.randomBytes(8).toString('hex');
      const extension = this.getFileExtension(file.originalname);
      const key = `${folder}/${timestamp}-${randomString}${extension}`;

      // Extraer metadatos EXIF si es imagen
      let exifData: Record<string, any> | undefined;
      if (this.isImage(file.mimetype)) {
        exifData = await this.extractExifData(file.buffer);
      }

      // Subir archivo original
      await this.uploadToS3(key, file.buffer, file.mimetype);

      const result: FileUploadResult = {
        url: this.getPublicUrl(key),
        key,
        bucket: this.s3Config.bucket,
        size: file.size,
        mimeType: file.mimetype,
        hash,
        metadata: {
          originalName: file.originalname,
          uploadedAt: new Date(),
          uploadedBy: userId,
          exifData,
        },
      };

      // Generar thumbnail si es solicitado y es imagen
      if (generateThumbnail && this.isImage(file.mimetype)) {
        const thumbnailKey = await this.generateThumbnail(
          file.buffer,
          folder,
          timestamp,
          randomString,
          extension,
        );
        result.thumbnailUrl = this.getPublicUrl(thumbnailKey);
      }

      this.logger.log(`Archivo subido exitosamente: ${key}`);
      return result;
    } catch (error) {
      this.logger.error(`Error al subir archivo: ${error.message}`, error.stack);
      throw new BadRequestException(
        `Error al subir archivo: ${error.message}`,
      );
    }
  }

  // Sube múltiples archivos
  async uploadFiles(
    files: Express.Multer.File[],
    folder: string = 'uploads',
    generateThumbnails: boolean = false,
    userId?: number,
  ): Promise<FileUploadResult[]> {
    const uploadPromises = files.map((file) =>
      this.uploadFile(file, folder, generateThumbnails, userId),
    );
    return Promise.all(uploadPromises);
  }

  //  Genera una URL firmada temporal para acceder a un archivo privado
  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.s3Config.bucket,
        Key: key,
      });

      const url = await getSignedUrl(this.s3Client, command, { expiresIn });
      return url;
    } catch (error) {
      this.logger.error(
        `Error al generar URL firmada: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Error al generar URL firmada: ${error.message}`,
      );
    }
  }

  //  Elimina un archivo del bucket
  async deleteFile(key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.s3Config.bucket,
        Key: key,
      });

      await this.s3Client.send(command);
      this.logger.log(`Archivo eliminado: ${key}`);
    } catch (error) {
      this.logger.error(
        `Error al eliminar archivo: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Error al eliminar archivo: ${error.message}`,
      );
    }
  }

  //  Verifica si un archivo existe en el bucket
  async fileExists(key: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.s3Config.bucket,
        Key: key,
      });

      await this.s3Client.send(command);
      return true;
    } catch (error) {
      return false;
    }
  }

  //  Lista archivos en el bucket por prefijo(carpeta)
  async listFiles(prefix: string = '') {
    try {
      const command = new ListObjectsV2Command({
        Bucket: this.s3Config.bucket,
        Prefix: prefix,
      });

      const response = await this.s3Client.send(command);

      const files = response.Contents?.map((item) => ({
        key: item.Key,
        size: item.Size,
        lastModified: item.LastModified,
        url: this.getPublicUrl(item.Key || ''),
      })) || [];

      return {
        files,
        count: files.length,
        prefix,
      };
    } catch (error) {
      this.logger.error(
        `Error al listar archivos: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Error al listar archivos: ${error.message}`,
      );
    }
  }

  // Sube datos al S3
  private async uploadToS3(
    key: string,
    buffer: Buffer,
    contentType: string,
  ): Promise<void> {
    const command = new PutObjectCommand({
      Bucket: this.s3Config.bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    });

    await this.s3Client.send(command);
  }

  // Genera thumbnail de una imagen
  private async generateThumbnail(
    buffer: Buffer,
    folder: string,
    timestamp: number,
    randomString: string,
    extension: string,
  ): Promise<string> {
    try {
      const thumbnailBuffer = await sharp(buffer)
        .resize(300, 300, {
          fit: 'cover',
          position: 'center',
        })
        .jpeg({ quality: 80 })
        .toBuffer();

      const thumbnailKey = `${folder}/thumbnails/${timestamp}-${randomString}${extension}`;
      await this.uploadToS3(thumbnailKey, thumbnailBuffer, 'image/jpeg');

      return thumbnailKey;
    } catch (error) {
      this.logger.warn(
        `No se pudo generar thumbnail: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  //  Extrae metadatos EXIF de una imagen
  private async extractExifData(
    buffer: Buffer,
  ): Promise<Record<string, any> | undefined> {
    try {
      const parser = ExifParser.create(buffer);
      const result = parser.parse();

      if (!result.tags) {
        return undefined;
      }

      return {
        make: result.tags.Make,
        model: result.tags.Model,
        dateTime: result.tags.DateTime
          ? new Date(result.tags.DateTime * 1000)
          : undefined,
        gps: result.tags.GPSLatitude
          ? {
            latitude: result.tags.GPSLatitude,
            longitude: result.tags.GPSLongitude,
            altitude: result.tags.GPSAltitude,
          }
          : undefined,
        orientation: result.tags.Orientation,
        software: result.tags.Software,
        imageSize: {
          width: result.imageSize?.width,
          height: result.imageSize?.height,
        },
      };
    } catch (error) {
      this.logger.warn(
        `No se pudieron extraer metadatos EXIF: ${error.message}`,
      );
      return undefined;
    }
  }

  // Valida el archivo antes de subirlo
  private validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No se proporcionó ningún archivo');
    }

    if (file.size > this.maxFileSize) {
      throw new BadRequestException(
        `El archivo excede el tamaño máximo permitido (${this.maxFileSize / 1024 / 1024}MB)`,
      );
    }

    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Tipo de archivo no permitido. Tipos permitidos: ${this.allowedMimeTypes.join(', ')}`,
      );
    }
  }

  //  Genera hash SHA-256 de un archivo
  private generateHash(buffer: Buffer): string {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  // Obtiene la extensión del archivo
  private getFileExtension(filename: string): string {
    const parts = filename.split('.');
    return parts.length > 1 ? `.${parts.pop()}` : '';
  }

  //  Verifica si el MIME type es una imagen
  private isImage(mimeType: string): boolean {
    return mimeType.startsWith('image/');
  }

  // Genera URL pública para un archivo
  // Nota: Railway buckets son privados por defecto, usar getSignedUrl() para acceso
  private getPublicUrl(key: string): string {
    return `${this.s3Config.endpoint}/${this.s3Config.bucket}/${key}`;
  }
}
