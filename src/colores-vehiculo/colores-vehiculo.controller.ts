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
import { ColoresVehiculoService } from './colores-vehiculo.service';
import { CreateColorVehiculoDto } from './dto/create-color-vehiculo.dto';
import { UpdateColorVehiculoDto } from './dto/update-color-vehiculo.dto';
import { FiltrarColoresVehiculoDto } from './dto/filtrar-colores-vehiculo.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { CurrentTokenPayload } from '../auth/current-user.decorator';

@Controller('colores-vehiculo')
@UseGuards(JwtAuthGuard)
export class ColoresVehiculoController {
  constructor(private readonly coloresVehiculoService: ColoresVehiculoService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return {
      status: 'OK',
      message: 'Módulo de colores de vehículo funcionando correctamente',
      timestamp: new Date()
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createColorVehiculoDto: CreateColorVehiculoDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.coloresVehiculoService.create(createColorVehiculoDto, tokenPayload.sub);
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.coloresVehiculoService.obtenerEstadisticas();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.coloresVehiculoService.findOne(id);
  }

  @Get()
  findAll(@Query() filtros: FiltrarColoresVehiculoDto) {
    return this.coloresVehiculoService.findAll(filtros);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateColorVehiculoDto: UpdateColorVehiculoDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.coloresVehiculoService.update(id, updateColorVehiculoDto, tokenPayload.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentTokenPayload() tokenPayload: any) {
    return this.coloresVehiculoService.remove(id, tokenPayload.sub);
  }
}
