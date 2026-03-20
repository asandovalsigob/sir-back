import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { InfraccionConceptosService } from './infraccion-conceptos.service';
import { CreateInfraccionConceptoDto } from './dto/create-infraccion-concepto.dto';
import { UpdateInfraccionConceptoDto } from './dto/update-infraccion-concepto.dto';

@Controller('infraccion-conceptos')
export class InfraccionConceptosController {
  constructor(private readonly service: InfraccionConceptosService) {}

  @Post()
  create(@Body() dtos: CreateInfraccionConceptoDto[]) {
    return this.service.create(dtos);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateInfraccionConceptoDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
