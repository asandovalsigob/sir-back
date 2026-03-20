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
import { LeyIngresosService } from './ley-ingresos.service.js';
import { CreateLeyIngresosDto } from './dto/create-ley-ingresos.dto.js';
import { UpdateLeyIngresosDto } from './dto/update-ley-ingresos.dto.js';
import { FiltrarLeyIngresosDto } from './dto/filtrar-ley-ingresos.dto.js';
import { JwtAuthGuard } from '../auth/jwt.guard.js';

@Controller('ley-ingresos')
@UseGuards(JwtAuthGuard)
export class LeyIngresosController {
  constructor(private readonly leyIngresosService: LeyIngresosService) {}

  @Post()
  create(@Body() createLeyIngresosDto: CreateLeyIngresosDto) {
    return this.leyIngresosService.create(createLeyIngresosDto);
  }

  @Get()
  findAll(@Query() filtros?: FiltrarLeyIngresosDto) {
    return this.leyIngresosService.findAll(filtros);
  }

  @Get('vigente')
  findVigente(@Query() filtros?: FiltrarLeyIngresosDto) {
    return this.leyIngresosService.findVigente(filtros);
  }

  @Get('activas')
  findActivas(@Query() filtros?: FiltrarLeyIngresosDto) {
    return this.leyIngresosService.findActivas(filtros);
  }

  @Get('anio/:anio')
  findByAnio(@Param('anio') anio: string) {
    return this.leyIngresosService.findByAnio(parseInt(anio));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.leyIngresosService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateLeyIngresosDto: UpdateLeyIngresosDto,
  ) {
    return this.leyIngresosService.update(id, updateLeyIngresosDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.leyIngresosService.remove(id);
  }
}
