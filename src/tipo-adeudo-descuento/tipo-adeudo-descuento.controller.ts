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
import { TipoAdeudoDescuentoService } from './tipo-adeudo-descuento.service';
import { CreateTipoAdeudoDescuentoDto } from './dto/create-tipo-adeudo-descuento.dto';
import { UpdateTipoAdeudoDescuentoDto } from './dto/update-tipo-adeudo-descuento.dto';
import { FiltrarTipoAdeudoDescuentoDto } from './dto/filtrar-tipo-adeudo-descuento.dto';

@Controller('tipo-adeudo-descuento')
export class TipoAdeudoDescuentoController {
  constructor(private readonly service: TipoAdeudoDescuentoService) {}

  @Post()
  create(@Body() dto: CreateTipoAdeudoDescuentoDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query() filtros: FiltrarTipoAdeudoDescuentoDto) {
    return this.service.findAll(filtros);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTipoAdeudoDescuentoDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
