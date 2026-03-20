import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { DescuentosService } from './descuentos.service';
import { CreateDescuentoDto } from './dto/create-descuento.dto';
import { UpdateDescuentoDto } from './dto/update-descuento.dto';
import { FiltrarDescuentosDto } from './dto/filtrar-descuentos.dto';

@Controller('descuentos')
export class DescuentosController {
  constructor(private readonly service: DescuentosService) {}

  @Post()
  create(@Body() dto: CreateDescuentoDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query() filtros: FiltrarDescuentosDto) {
    return this.service.findAll(filtros);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDescuentoDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
