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
import { AccionesService } from './acciones.service';
import { CreateAccionDto } from './dto/create-accion.dto';
import { UpdateAccionDto } from './dto/update-accion.dto';
import { FiltrarAccionesDto, ActualizarOrdenAccionesDto } from './dto/filtrar-acciones.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';

@Controller('acciones')
@UseGuards(JwtAuthGuard)
export class AccionesController {
  constructor(private readonly accionesService: AccionesService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return { 
      status: 'OK', 
      message: 'Módulo de acciones funcionando correctamente', 
      timestamp: new Date() 
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createAccionDto: CreateAccionDto) {
    return {
      message: 'Acción creada exitosamente',
      data: await this.accionesService.create(createAccionDto),
    };
  }

  @Get()
  async findAll(@Query() filtros: FiltrarAccionesDto) {
    return {
      message: 'Acciones obtenidas exitosamente',
      data: await this.accionesService.findAll(filtros),
    };
  }

  @Get('estadisticas')
  async obtenerEstadisticas() {
    return {
      message: 'Estadísticas obtenidas exitosamente',
      data: await this.accionesService.obtenerEstadisticas(),
    };
  }

  @Get('niveles-criticidad')
  async obtenerNivelesCriticidad() {
    return {
      message: 'Niveles de criticidad obtenidos exitosamente',
      data: await this.accionesService.obtenerNivelesCriticidad(),
    };
  }

  @Get('categoria/:categoria')
  async obtenerAccionesPorCategoria(@Param('categoria') categoria: string) {
    return {
      message: `Acciones de la categoría ${categoria} obtenidas exitosamente`,
      data: await this.accionesService.obtenerAccionesPorCategoria(categoria),
    };
  }

  @Get('modulo/:idModulo')
  async findByModulo(@Param('idModulo', ParseIntPipe) idModulo: number) {
    return {
      message: 'Acciones del módulo obtenidas exitosamente',
      data: await this.accionesService.findByModulo(idModulo),
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return {
      message: 'Acción obtenida exitosamente',
      data: await this.accionesService.findOne(id),
    };
  }

  @Patch('actualizar-orden')
  async actualizarOrden(@Body() actualizarOrdenDto: ActualizarOrdenAccionesDto) {
    return {
      message: 'Orden actualizado exitosamente',
      data: await this.accionesService.actualizarOrden(actualizarOrdenDto),
    };
  }

  @Patch(':id')
  async update(
  @Param('id', ParseIntPipe) id: number,
    @Body() updateAccionDto: UpdateAccionDto,
  ) {
    return {
      message: 'Acción actualizada exitosamente',
      data: await this.accionesService.update(id, updateAccionDto),
    };
  }

  @Post(':id/duplicar')
  async duplicarAccion(
  @Param('id', ParseIntPipe) id: number,
    @Body() body: { nuevoCodigo: string; nuevoNombre: string },
  ) {
    return {
      message: 'Acción duplicada exitosamente',
      data: await this.accionesService.duplicarAccion(id, body.nuevoCodigo, body.nuevoNombre),
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.accionesService.remove(id);
  }
}
