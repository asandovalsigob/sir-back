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
import { EstadosAdeudoService } from './estados-adeudo.service.js';
import { CreateEstadosAdeudoDto } from './dto/create-estados-adeudo.dto.js';
import { UpdateEstadosAdeudoDto } from './dto/update-estados-adeudo.dto.js';
import { FiltrarEstadosAdeudoDto } from './dto/filtrar-estados-adeudo.dto.js';
import { JwtAuthGuard } from '../auth/jwt.guard.js';

@Controller('estados-adeudo')
@UseGuards(JwtAuthGuard)
export class EstadosAdeudoController {
  constructor(private readonly service: EstadosAdeudoService) {}

  @Post()
  create(@Body() dto: CreateEstadosAdeudoDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query() filtros?: FiltrarEstadosAdeudoDto) {
    return this.service.findAll(filtros);
  }

  @Get('activos')
  findActivos(@Query() filtros?: FiltrarEstadosAdeudoDto) {
    return this.service.findActivos(filtros);
  }

  @Get('finales')
  findEstadosFinales(@Query() filtros?: FiltrarEstadosAdeudoDto) {
    return this.service.findEstadosFinales(filtros);
  }

  @Get('codigo/:codigo')
  findByCodigo(@Param('codigo') codigo: string) {
    return this.service.findByCodigo(codigo);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEstadosAdeudoDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
