import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { DescuentosAplicadosService } from './descuentos-aplicados.service';
import { CreateDescuentoAplicadoDto } from './dto/create-descuento-aplicado.dto';
import { UpdateDescuentoAplicadoDto } from './dto/update-descuento-aplicado.dto';
import { FiltrarDescuentoAplicadoDto } from './dto/filtrar-descuento-aplicado.dto';

@Controller('descuentos-aplicados')
export class DescuentosAplicadosController {
  constructor(
    private readonly descuentosAplicadosService: DescuentosAplicadosService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createDescuentoAplicadoDto: CreateDescuentoAplicadoDto) {
    return this.descuentosAplicadosService.create(createDescuentoAplicadoDto);
  }

  @Get()
  findAll(@Query() filtros: FiltrarDescuentoAplicadoDto) {
    return this.descuentosAplicadosService.findAll(filtros);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.descuentosAplicadosService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDescuentoAplicadoDto: UpdateDescuentoAplicadoDto,
  ) {
    return this.descuentosAplicadosService.update(id, updateDescuentoAplicadoDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.descuentosAplicadosService.remove(id);
  }
}
