import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ModelosVehiculoService } from './modelos-vehiculo.service';
import { CreateModeloVehiculoDto } from './dto/create-modelo-vehiculo.dto';
import { UpdateModeloVehiculoDto } from './dto/update-modelo-vehiculo.dto';
import { FiltrarModelosVehiculoDto } from './dto/filtrar-modelos-vehiculo.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { CurrentUser, CurrentTokenPayload } from '../auth/current-user.decorator';

@Controller('modelos-vehiculo')
@UseGuards(JwtAuthGuard)
export class ModelosVehiculoController {
  constructor(private readonly modelosVehiculoService: ModelosVehiculoService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return {
      status: 'OK',
      message: 'Módulo de modelos de vehículo funcionando correctamente',
      timestamp: new Date()
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createModeloVehiculoDto: CreateModeloVehiculoDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.modelosVehiculoService.create(createModeloVehiculoDto, tokenPayload?.sub);
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.modelosVehiculoService.obtenerEstadisticas();
  }

  @Get('por-submarca/:idSubmarca')
  findBySubmarca(@Param('idSubmarca', ParseIntPipe) idSubmarca: number) {
    return this.modelosVehiculoService.findBySubmarca(idSubmarca);
  }

  @Get('por-marca/:idMarca')
  findByMarca(@Param('idMarca', ParseIntPipe) idMarca: number) {
    return this.modelosVehiculoService.findByMarca(idMarca);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.modelosVehiculoService.findOne(id);
  }

  @Get()
  findAll(@Query() filtros: FiltrarModelosVehiculoDto) {
    return this.modelosVehiculoService.findAll(filtros);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateModeloVehiculoDto: UpdateModeloVehiculoDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.modelosVehiculoService.update(id, updateModeloVehiculoDto, tokenPayload?.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentTokenPayload() tokenPayload: any) {
    return this.modelosVehiculoService.remove(id, tokenPayload?.sub);
  }
}
