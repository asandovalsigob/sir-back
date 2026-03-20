import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { RetirosService } from './retiros.service';
import { CreateRetiroDto } from './dto/create-retiro.dto';
import { UpdateRetiroDto } from './dto/update-retiro.dto';
import { FiltrarRetirosDto } from './dto/filtrar-retiros.dto';

@Controller('retiros')
export class RetirosController {
  constructor(private readonly service: RetirosService) {}

  @Post()
  create(@Body() dto: CreateRetiroDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query() filtros: FiltrarRetirosDto) {
    return this.service.findAll(filtros);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRetiroDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
