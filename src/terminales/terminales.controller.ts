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
  HttpStatus,
  HttpCode,
  ParseIntPipe,
} from '@nestjs/common';
import { TerminalesService } from './terminales.service';
import { CreateTerminalDto } from './dto/create-terminal.dto';
import { UpdateTerminalDto } from './dto/update-terminal.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';

@Controller('terminales')
export class TerminalesController {
  constructor(private readonly terminalesService: TerminalesService) {}

  @Public()
  @Get('test/health')
  @HttpCode(HttpStatus.OK)
  healthCheck() {
    return {
      status: 'ok',
      service: 'Terminales',
      timestamp: new Date().toISOString(),
      message: 'Servicio de terminales funcionando correctamente',
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTerminalDto: CreateTerminalDto) {
    return this.terminalesService.create(createTerminalDto);
  }

  @Public()
  @Get()
  async findAll(
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.terminalesService.findAll(page, limit);
  }

  @Public()
  @Get('estadisticas')
  async getEstadisticas() {
    return this.terminalesService.getEstadisticas();
  }

  @Public()
  @Get('tipo/:tipo')
  async findByTipo(@Param('tipo') tipo: string) {
    return this.terminalesService.findByTipo(tipo);
  }

  @Public()
  @Get('numero-serie/:numeroSerie')
  async findByNumeroSerie(@Param('numeroSerie') numeroSerie: string) {
    return this.terminalesService.findByNumeroSerie(numeroSerie);
  }

  @Public()
  @Get('buscar/codigo/:codigo')
  async buscarPorCodigo(@Param('codigo') codigo: string) {
    return this.terminalesService.buscarPorCodigo(codigo);
  }

  @Public()
  @Get('buscar/nombre/:nombre')
  async buscarPorNombre(@Param('nombre') nombre: string) {
    return this.terminalesService.buscarPorNombre(nombre);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/actualizar-conexion')
  @HttpCode(HttpStatus.OK)
  async actualizarEstadoConexion(@Param('id', ParseIntPipe) id: number) {
    return this.terminalesService.actualizarEstadoConexion(id);
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.terminalesService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() updateTerminalDto: UpdateTerminalDto) {
    return this.terminalesService.update(id, updateTerminalDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.terminalesService.remove(id);
  }
}
