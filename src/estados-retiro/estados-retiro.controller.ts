import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { EstadosRetiroService } from './estados-retiro.service';
import { CreateEstadosRetiroDto } from './dto/create-estados-retiro.dto';
import { UpdateEstadosRetiroDto } from './dto/update-estados-retiro.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';

@Controller('estados-retiro')
@UseGuards(JwtAuthGuard)
export class EstadosRetiroController {
  constructor(private readonly estadosRetiroService: EstadosRetiroService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return {
      status: 'OK',
      message: 'Módulo de estados de retiro funcionando correctamente',
      timestamp: new Date(),
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createEstadosRetiroDto: CreateEstadosRetiroDto) {
    return this.estadosRetiroService.create(createEstadosRetiroDto);
  }

  @Get()
  findAll() {
    return this.estadosRetiroService.findAll();
  }

  @Get('activos')
  findActivos() {
    return this.estadosRetiroService.findActivos();
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.estadosRetiroService.obtenerEstadisticas();
  }

  @Get('codigo/:codigo')
  findByCodigo(@Param('codigo') codigo: string) {
    return this.estadosRetiroService.findByCodigo(codigo);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.estadosRetiroService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEstadosRetiroDto: UpdateEstadosRetiroDto,
  ) {
    return this.estadosRetiroService.update(id, updateEstadosRetiroDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.estadosRetiroService.remove(id);
  }
}

