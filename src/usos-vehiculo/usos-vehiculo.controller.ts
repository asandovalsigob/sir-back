import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsosVehiculoService } from './usos-vehiculo.service';
import { CreateUsoVehiculoDto } from './dto/create-uso-vehiculo.dto';
import { UpdateUsoVehiculoDto } from './dto/update-uso-vehiculo.dto';
import { FiltrarUsosVehiculoDto } from './dto/filtrar-usos-vehiculo.dto';

@Controller('usos-vehiculo')
export class UsosVehiculoController {
  constructor(private readonly usosVehiculoService: UsosVehiculoService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createUsoVehiculoDto: CreateUsoVehiculoDto) {
    return this.usosVehiculoService.create(createUsoVehiculoDto);
  }

  @Get()
  findAll(@Query() filtros: FiltrarUsosVehiculoDto) {
    return this.usosVehiculoService.findAll(filtros);
  }

  @Get('estadisticas')
  getEstadisticas() {
    return this.usosVehiculoService.getEstadisticas();
  }

  @Get('codigo/:codigo')
  findByCodigo(@Param('codigo') codigo: string) {
    return this.usosVehiculoService.findByCodigo(codigo);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usosVehiculoService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUsoVehiculoDto: UpdateUsoVehiculoDto,
  ) {
    return this.usosVehiculoService.update(id, updateUsoVehiculoDto);
  }

  @Patch(':id/toggle-activo')
  toggleActivo(@Param('id', ParseIntPipe) id: number) {
    return this.usosVehiculoService.toggleActivo(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usosVehiculoService.remove(id);
  }
}
