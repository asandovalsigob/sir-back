import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { CategoriasEvidenciaService } from './categorias-evidencia.service';
import { CreateCategoriaEvidenciaDto } from './dto/create-categoria-evidencia.dto';
import { UpdateCategoriaEvidenciaDto } from './dto/update-categoria-evidencia.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller('categorias-evidencia')
@UseGuards(JwtAuthGuard)
export class CategoriasEvidenciaController {
  constructor(
    private readonly categoriasEvidenciaService: CategoriasEvidenciaService,
  ) {}

  @Post()
  create(@Body() createDto: CreateCategoriaEvidenciaDto) {
    return this.categoriasEvidenciaService.create(createDto);
  }

  @Get()
  findAll(@Query('activo') activo?: string) {
    const activoBoolean =
      activo !== undefined ? activo === 'true' : undefined;
    return this.categoriasEvidenciaService.findAll(activoBoolean);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasEvidenciaService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateDto: UpdateCategoriaEvidenciaDto) {
    return this.categoriasEvidenciaService.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasEvidenciaService.remove(id);
  }
}
