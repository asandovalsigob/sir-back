import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  Body,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { StorageService } from './storage.service';
import { UploadFileDto } from './dto/upload-file.dto';

@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  /**
   * Sube un solo archivo
   * POST /storage/upload
   */
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadDto: UploadFileDto,
  ) {
    if (!file) {
      throw new BadRequestException('No se proporcionó ningún archivo');
    }

    const result = await this.storageService.uploadFile(
      file,
      uploadDto.folder || 'uploads',
      uploadDto.generateThumbnail || false,
    );

    return {
      success: true,
      message: 'Archivo subido exitosamente',
      data: result,
    };
  }

  /**
   * Sube múltiples archivos
   * POST /storage/upload-multiple
   */
  @Post('upload-multiple')
  @UseInterceptors(FilesInterceptor('files', 10)) // Máximo 10 archivos
  async uploadFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() uploadDto: UploadFileDto,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No se proporcionaron archivos');
    }

    const results = await this.storageService.uploadFiles(
      files,
      uploadDto.folder || 'uploads',
      uploadDto.generateThumbnail || false,
    );

    return {
      success: true,
      message: `${results.length} archivo(s) subido(s) exitosamente`,
      data: results,
    };
  }

  /**
   * Genera URL firmada temporal para acceder a un archivo
   * GET /storage/signed-url/:key
   */
  @Get('signed-url')
  async getSignedUrl(
    @Query('key') key: string,
    @Query('expiresIn') expiresIn?: number,
  ) {
    if (!key) {
      throw new BadRequestException('Se requiere el parámetro "key"');
    }

    const url = await this.storageService.getSignedUrl(
      key,
      expiresIn ? parseInt(expiresIn.toString()) : 3600,
    );

    return {
      success: true,
      data: {
        url,
        expiresIn: expiresIn || 3600,
      },
    };
  }

  /**
   * Verifica si un archivo existe
   * GET /storage/exists/:key
   */
  @Get('exists')
  async fileExists(@Query('key') key: string) {
    if (!key) {
      throw new BadRequestException('Se requiere el parámetro "key"');
    }

    const exists = await this.storageService.fileExists(key);

    return {
      success: true,
      data: {
        exists,
        key,
      },
    };
  }

  /**
   * Elimina un archivo
   * DELETE /storage/:key
   */
  @Delete()
  async deleteFile(@Query('key') key: string) {
    if (!key) {
      throw new BadRequestException('Se requiere el parámetro "key"');
    }

    await this.storageService.deleteFile(key);

    return {
      success: true,
      message: 'Archivo eliminado exitosamente',
      data: {
        key,
      },
    };
  }

  /**
   * Lista archivos en el bucket
   * GET /storage/list?prefix=evidencias-infracciones/
   */
  @Get('list')
  async listFiles(@Query('prefix') prefix?: string) {
    const result = await this.storageService.listFiles(prefix || '');

    return {
      success: true,
      data: result,
    };
  }
}
