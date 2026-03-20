import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { EvidenciasInfraccionService } from './evidencias-infraccion.service';
import { UpdateEvidenciaInfraccionDto } from './dto/update-evidencia-infraccion.dto';
import { UploadEvidenciaDto } from './dto/upload-evidencia.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { Public } from '../auth/public.decorator';

@Controller('evidencias-infraccion')
@UseGuards(JwtAuthGuard)
export class EvidenciasInfraccionController {
  constructor(private readonly service: EvidenciasInfraccionService) {}

  @Post('upload/:idInfraccion')
  @UseInterceptors(FileInterceptor('file'))
  async create(
    @Param('idInfraccion', ParseIntPipe) idInfraccion: number,
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadDto: UploadEvidenciaDto,
    @CurrentUser() user: any,
  ) {
    if (!file) {
      throw new BadRequestException('No se proporcionó ningún archivo');
    }

    return this.service.create(
      idInfraccion,
      file,
      user.id_usuario,
      uploadDto.idCategoriaEvidencia,
      uploadDto.ordenVisualizacion,
    );
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Public()
  @Get('infraccion/:idInfraccion')
  async findByInfraccion(@Param('idInfraccion', ParseIntPipe) idInfraccion: number) {
    return this.service.findByInfraccion(idInfraccion);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Public()
  @Get(':id/signed-url')
  async getSignedUrl(
    @Param('id', ParseIntPipe) id: number,
    @Query('expiresIn') expiresIn?: number,
  ) {
    return this.service.getSignedUrl(
      id,
      expiresIn ? parseInt(expiresIn.toString()) : 3600,
    );
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateEvidenciaInfraccionDto,
    @CurrentUser() user: any,
  ) {
    return this.service.update(id, updateDto, user.id_usuario);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
