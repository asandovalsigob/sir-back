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
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { VehiculosInfraccionService } from './vehiculos-infraccion.service';
import { CreateVehiculoInfraccionDto } from './dto/create-vehiculo-infraccion.dto';
import { UpdateVehiculoInfraccionDto } from './dto/update-vehiculo-infraccion.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';

@Controller('vehiculos-infraccion')
@UseGuards(JwtAuthGuard)
export class VehiculosInfraccionController {
  constructor(private readonly vehiculosInfraccionService: VehiculosInfraccionService) {}

  @Post()
  create(@Body() createVehiculoInfraccionDto: CreateVehiculoInfraccionDto) {
    return this.vehiculosInfraccionService.create(createVehiculoInfraccionDto);
  }

  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('tipoIdentificacion') tipoIdentificacion?: string,
    @Query('estadoNormalizacion') estadoNormalizacion?: string,
    @Query('search') search?: string,
  ) {
    return this.vehiculosInfraccionService.findAll(page, limit, tipoIdentificacion, estadoNormalizacion, search);
  }

  @Get('estadisticas')
  @Public()
  obtenerEstadisticas() {
    return this.vehiculosInfraccionService.obtenerEstadisticas();
  }

  @Get('buscar-por-placa')
  @Public()
  buscarPorPlaca(@Query('placa') placa: string) {
    if (!placa || placa.trim().length === 0) {
      return {
        success: false,
        message: 'El parámetro placa es requerido',
        data: []
      };
    }
    return this.vehiculosInfraccionService.findByPlaca(placa.trim());
  }

  @Get('estado/:estado')
  @Public()
  obtenerPorEstado(@Param('estado') estado: string) {
    return this.vehiculosInfraccionService.findByEstadoNormalizacion(estado);
  }

  @Get('test/health')
  @Public()
  testHealth() {
    return {
      status: 'ok',
      message: 'Módulo de Vehículos de Infracción funcionando correctamente',
      timestamp: new Date().toISOString(),
      endpoints: {
        create: 'POST /vehiculos-infraccion',
        findAll: 'GET /vehiculos-infraccion',
        findOne: 'GET /vehiculos-infraccion/:id',
        update: 'PATCH /vehiculos-infraccion/:id',
        remove: 'DELETE /vehiculos-infraccion/:id',
        estadisticas: 'GET /vehiculos-infraccion/estadisticas',
        buscarPorPlaca: 'GET /vehiculos-infraccion/buscar-por-placa?placa=...',
        obtenerPorEstado: 'GET /vehiculos-infraccion/estado/:estado',
        normalizar: 'PATCH /vehiculos-infraccion/:id/normalizar',
      }
    };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.vehiculosInfraccionService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateVehiculoInfraccionDto: UpdateVehiculoInfraccionDto,
  ) {
    return this.vehiculosInfraccionService.update(id, updateVehiculoInfraccionDto);
  }

  @Patch(':id/normalizar')
  normalizarVehiculo(@Param('id', ParseIntPipe) id: number) {
    return this.vehiculosInfraccionService.normalizarVehiculo(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.vehiculosInfraccionService.remove(id);
  }
}
