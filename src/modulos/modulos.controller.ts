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
  HttpCode,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';
import { ModulosService } from './modulos.service';
import { CreateModuloDto } from './dto/create-modulo.dto';
import { UpdateModuloDto } from './dto/update-modulo.dto';
import { FiltrarModulosDto } from './dto/filtrar-modulos.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';

@Controller('modulos')
@UseGuards(JwtAuthGuard)
export class ModulosController {
  constructor(private readonly modulosService: ModulosService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return { 
      status: 'OK', 
      message: 'Módulo de módulos funcionando correctamente', 
      timestamp: new Date(),
      pathFieldSupported: true
    };
  }

  @Public()
  @Post('test/path')
  @HttpCode(HttpStatus.CREATED)
  async testPathField(@Body() data: { codigo: string; nombre: string; path?: string }) {
    return {
      message: 'Prueba del campo path exitosa',
      data: await this.modulosService.create({
        codigo: data.codigo,
        nombre: data.nombre,
        path: data.path,
        descripcion: 'Módulo de prueba para el campo path',
        activo: true
      }),
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createModuloDto: CreateModuloDto) {
    return {
      message: 'Módulo creado exitosamente',
      data: await this.modulosService.create(createModuloDto),
    };
  }

  @Get()
  async findAll(@Query() filtros: FiltrarModulosDto) {
    return {
      message: 'Módulos obtenidos exitosamente',
      data: await this.modulosService.findAll(filtros),
    };
  }

  @Get('activos')
  async findActiveModules() {
    return {
      message: 'Módulos activos obtenidos exitosamente',
      data: await this.modulosService.findActiveModules(),
    };
  }

  @Get('estadisticas')
  async obtenerEstadisticas() {
    return {
      message: 'Estadísticas obtenidas exitosamente',
      data: await this.modulosService.obtenerEstadisticas(),
    };
  }

  @Get('categorias')
  async obtenerCategorias() {
    return {
      message: 'Categorías obtenidas exitosamente',
      data: await this.modulosService.obtenerCategorias(),
    };
  }

  @Get('subcategorias')
  async obtenerSubcategorias(@Query('categoria') categoria?: string) {
    return {
      message: 'Subcategorías obtenidas exitosamente',
      data: await this.modulosService.obtenerSubcategorias(categoria),
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return {
      message: 'Módulo obtenido exitosamente',
      data: await this.modulosService.findOne(id),
    };
  }

  @Patch(':id')
  async update(
  @Param('id', ParseIntPipe) id: number,
    @Body() updateModuloDto: UpdateModuloDto,
  ) {
    return {
      message: 'Módulo actualizado exitosamente',
      data: await this.modulosService.update(id, updateModuloDto),
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.modulosService.remove(id);
  }
}
