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
import { CanalesRegistroService } from './canales-registro.service';
import { CreateCanalRegistroDto, UpdateCanalRegistroDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';

@Controller('canales-registro')
@UseGuards(JwtAuthGuard)
export class CanalesRegistroController {
  constructor(private readonly canalesRegistroService: CanalesRegistroService) {}

  @Post()
  create(@Body() createCanalRegistroDto: CreateCanalRegistroDto) {
    const test = this.canalesRegistroService.create(createCanalRegistroDto);
    console.log(test)
    return test;
  }

  @Get()
  @Public()
  findAll() {
    return this.canalesRegistroService.findAll();
  }

  @Get('estadisticas')
  @Public()
  obtenerEstadisticas() {
    return this.canalesRegistroService.obtenerEstadisticas();
  }

  @Get('tipo/:tipoCanal')
  @Public()
  findByTipoCanal(@Param('tipoCanal') tipoCanal: string) {
    return this.canalesRegistroService.findByTipoCanal(tipoCanal);
  }

  @Get('codigo/:codigo')
  @Public()
  findByCodigo(@Param('codigo') codigo: string) {
    return this.canalesRegistroService.findByCodigo(codigo);
  }

  @Get('filtrar')
  @Public()
  filtrarPorEstado(@Query('activo') activo: string) {
    const isActivo = activo === 'true';
    return this.canalesRegistroService.filtrarPorEstado(isActivo);
  }

  @Get(':id')
  @Public()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.canalesRegistroService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateCanalRegistroDto: UpdateCanalRegistroDto) {
    return this.canalesRegistroService.update(id, updateCanalRegistroDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.canalesRegistroService.remove(id);
  }
}
