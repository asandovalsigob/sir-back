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
import { DetallesPagoService } from './detalles-pago.service';
import { CreateDetallePagoDto } from './dto/create-detalle-pago.dto';
import { UpdateDetallePagoDto } from './dto/update-detalle-pago.dto';
import { FiltrarDetallePagoDto } from './dto/filtrar-detalle-pago.dto';

@Controller('detalles-pago')
export class DetallesPagoController {
  constructor(private readonly detallesPagoService: DetallesPagoService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createDetallePagoDto: CreateDetallePagoDto) {
    return this.detallesPagoService.create(createDetallePagoDto);
  }

  @Get()
  findAll(@Query() filtros: FiltrarDetallePagoDto) {
    return this.detallesPagoService.findAll(filtros);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.detallesPagoService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDetallePagoDto: UpdateDetallePagoDto,
  ) {
    return this.detallesPagoService.update(id, updateDetallePagoDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.detallesPagoService.remove(id);
  }
}
