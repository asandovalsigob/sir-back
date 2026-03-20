import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { TiposVehiculoService } from './tipos-vehiculo.service';
import { CreateTipoVehiculoDto } from './dto/create-tipo-vehiculo.dto';
import { UpdateTipoVehiculoDto } from './dto/update-tipo-vehiculo.dto';
import { FiltrarTiposVehiculoDto } from './dto/filtrar-tipos-vehiculo.dto';

@Controller('tipos-vehiculo')
export class TiposVehiculoController {
  constructor(private readonly tiposVehiculoService: TiposVehiculoService) {}

  @Post()
  create(@Body() createTipoVehiculoDto: CreateTipoVehiculoDto) {
    return this.tiposVehiculoService.create(createTipoVehiculoDto);
  }

  @Get()
  findAll(@Query() filtros: FiltrarTiposVehiculoDto) {
    return this.tiposVehiculoService.findAll(filtros);
  }

  @Get('estadisticas')
  getEstadisticas() {
    return this.tiposVehiculoService.getEstadisticas();
  }

  @Get('codigo/:codigo')
  findByCodigo(@Param('codigo') codigo: string) {
    return this.tiposVehiculoService.findByCodigo(codigo);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tiposVehiculoService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTipoVehiculoDto: UpdateTipoVehiculoDto,
  ) {
    return this.tiposVehiculoService.update(id, updateTipoVehiculoDto);
  }

  @Patch(':id/toggle-activo')
  toggleActivo(@Param('id', ParseIntPipe) id: number) {
    return this.tiposVehiculoService.toggleActivo(id);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tiposVehiculoService.remove(id);
  }
}
