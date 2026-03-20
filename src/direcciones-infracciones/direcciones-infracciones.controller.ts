import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, ParseIntPipe, DefaultValuePipe, ParseBoolPipe } from '@nestjs/common';
import { DireccionesInfraccionesService } from './direcciones-infracciones.service';
import { CreateDireccionInfraccionDto, UpdateDireccionInfraccionDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { CurrentTokenPayload } from '../auth/current-user.decorator';

@Controller('direcciones-infracciones')
@UseGuards(JwtAuthGuard)
export class DireccionesInfraccionesController {
  constructor(private readonly direccionesInfraccionesService: DireccionesInfraccionesService) {}

  @Post()
  create(
    @Body() createDireccionInfraccionDto: CreateDireccionInfraccionDto,
    @CurrentTokenPayload() tokenPayload: any
  ) {
    // Asignar el sub del token JWT como idUsuarioCreacion
    return this.direccionesInfraccionesService.create({
      ...createDireccionInfraccionDto,
      idUsuarioCreacion: tokenPayload?.sub,
    });
  }

  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('activo') activo?: string
  ) {
    const activoBoolean = activo !== undefined ? activo === 'true' : undefined;
    return this.direccionesInfraccionesService.findAll(page, limit, activoBoolean);
  }

  @Get('estadisticas')
  @Public()
  getEstadisticas() {
    return this.direccionesInfraccionesService.getEstadisticas();
  }

  @Get('area')
  @Public()
  findByArea(
    @Query('latitud_min', ParseIntPipe) latitudMin: number,
    @Query('latitud_max', ParseIntPipe) latitudMax: number,
    @Query('longitud_min', ParseIntPipe) longitudMin: number,
    @Query('longitud_max', ParseIntPipe) longitudMax: number
  ) {
    return this.direccionesInfraccionesService.findByArea(latitudMin, latitudMax, longitudMin, longitudMax);
  }

  @Get('colonia/:colonia')
  @Public()
  findByColonia(@Param('colonia') colonia: string) {
    return this.direccionesInfraccionesService.findByColonia(colonia);
  }

  @Get(':id')
  @Public()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.direccionesInfraccionesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateDireccionInfraccionDto: UpdateDireccionInfraccionDto) {
    return this.direccionesInfraccionesService.update(id, updateDireccionInfraccionDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.direccionesInfraccionesService.remove(id);
  }
}
