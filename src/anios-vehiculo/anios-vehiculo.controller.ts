import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { CurrentUser, CurrentTokenPayload } from '../auth/current-user.decorator';
import { AniosVehiculoService } from './anios-vehiculo.service';
import { CreateAnioVehiculoDto } from './dto/create-anio-vehiculo.dto';
import { UpdateAnioVehiculoDto } from './dto/update-anio-vehiculo.dto';
import { FiltrarAniosVehiculoDto } from './dto/filtrar-anios-vehiculo.dto';

@Controller('anios-vehiculo')
@UseGuards(JwtAuthGuard)
export class AniosVehiculoController {
  constructor(private readonly aniosVehiculoService: AniosVehiculoService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createAnioVehiculoDto: CreateAnioVehiculoDto,
    @CurrentTokenPayload() tokenPayload: any,
  ) {
    // Usar el sub del token JWT como idUsuarioCreacion
    return this.aniosVehiculoService.create(createAnioVehiculoDto, tokenPayload?.sub);
  }

  @Get()
  async findAll(@Query() filtros: FiltrarAniosVehiculoDto) {
    return this.aniosVehiculoService.findAll(filtros);
  }

  @Get('estadisticas')
  async obtenerEstadisticas() {
    return this.aniosVehiculoService.obtenerEstadisticas();
  }

  @Get('rango')
  async findByRango(
    @Query('anioDesde') anioDesde: string,
    @Query('anioHasta') anioHasta: string,
  ) {
    const desde = parseInt(anioDesde);
    const hasta = parseInt(anioHasta);
    
    if (isNaN(desde) || isNaN(hasta)) {
      throw new Error('Los parámetros anioDesde y anioHasta deben ser números válidos');
    }

    return this.aniosVehiculoService.findByRango(desde, hasta);
  }

  @Post('generar-automaticamente')
  @HttpCode(HttpStatus.CREATED)
  async generarAniosAutomaticamente(
    @Body('anioInicio') anioInicio: number,
    @Body('anioFin') anioFin: number,
    @CurrentTokenPayload() tokenPayload: any,
  ) {
    return this.aniosVehiculoService.generarAniosAutomaticamente(
      anioInicio,
      anioFin,
      tokenPayload?.sub,
    );
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.aniosVehiculoService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAnioVehiculoDto: UpdateAnioVehiculoDto,
    @CurrentTokenPayload() tokenPayload: any,
  ) {
    return this.aniosVehiculoService.update(
      id,
      updateAnioVehiculoDto,
      tokenPayload?.sub,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number, @CurrentTokenPayload() tokenPayload: any) {
    return this.aniosVehiculoService.remove(id, tokenPayload?.sub);
  }
}
