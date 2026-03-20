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
import { CajasService } from './cajas.service';
import { CreateCajaDto } from './dto/create-caja.dto';
import { UpdateCajaDto } from './dto/update-caja.dto';
import { FiltrarCajasDto } from './dto/filtrar-cajas.dto';

@Controller('cajas')
export class CajasController {
  constructor(private readonly service: CajasService) {}

  @Post()
  create(@Body() dto: CreateCajaDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query() filtros: FiltrarCajasDto) {
    return this.service.findAll(filtros);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCajaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
