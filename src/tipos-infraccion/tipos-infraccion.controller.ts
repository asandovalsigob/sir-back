import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
  ParseBoolPipe,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { TiposInfraccionService } from './tipos-infraccion.service';
import { CreateTipoInfraccionDto } from './dto/create-tipo-infraccion.dto';
import { UpdateTipoInfraccionDto } from './dto/update-tipo-infraccion.dto';

@Controller('tipos-infraccion')
@UseGuards(JwtAuthGuard)
export class TiposInfraccionController {
  constructor(private readonly tiposInfraccionService: TiposInfraccionService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return { 
      status: 'OK', 
      message: 'Módulo de tipos de infracción funcionando correctamente', 
      timestamp: new Date() 
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createTipoInfraccionDto: CreateTipoInfraccionDto) {
    return this.tiposInfraccionService.create(createTipoInfraccionDto);
  }

  @Get()
  findAll(
    @Query('nombre') nombre?: string,
    @Query('codigo') codigo?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    return this.tiposInfraccionService.findAll({ nombre, codigo, page, pageSize });
  }

  @Get('activos')
  findActive() {
    return this.tiposInfraccionService.findActive();
  }

  @Get('estadisticas')
  getEstadisticas() {
    return this.tiposInfraccionService.getEstadisticas();
  }

  @Get('requiere-vehiculo/:requiere')
  findByRequiereVehiculo(@Param('requiere', ParseBoolPipe) requiereVehiculo: boolean) {
    return this.tiposInfraccionService.findByRequiereVehiculo(requiereVehiculo);
  }

  @Get('buscar/codigo/:codigo')
  buscarPorCodigo(@Param('codigo') codigo: string) {
    return this.tiposInfraccionService.buscarPorCodigo(codigo);
  }

  @Get('buscar/nombre/:nombre')
  buscarPorNombre(@Param('nombre') nombre: string) {
    return this.tiposInfraccionService.buscarPorNombre(nombre);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tiposInfraccionService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTipoInfraccionDto: UpdateTipoInfraccionDto,
  ) {
    return this.tiposInfraccionService.update(id, updateTipoInfraccionDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tiposInfraccionService.remove(id);
  }
}