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
import { MarcasVehiculoService } from './marcas-vehiculo.service';
import { CreateMarcaVehiculoDto } from './dto/create-marca-vehiculo.dto';
import { UpdateMarcaVehiculoDto } from './dto/update-marca-vehiculo.dto';
import { FiltrarMarcasVehiculoDto } from './dto/filtrar-marcas-vehiculo.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { CurrentUser, CurrentTokenPayload } from '../auth/current-user.decorator';

@Controller('marcas-vehiculo')
@UseGuards(JwtAuthGuard)
export class MarcasVehiculoController {
  constructor(private readonly marcasVehiculoService: MarcasVehiculoService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return {
      status: 'OK',
      message: 'Módulo de marcas de vehículo funcionando correctamente',
      timestamp: new Date()
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createMarcaVehiculoDto: CreateMarcaVehiculoDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.marcasVehiculoService.create(createMarcaVehiculoDto, tokenPayload?.sub);
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.marcasVehiculoService.obtenerEstadisticas();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.marcasVehiculoService.findOne(id);
  }

  @Get()
  findAll(@Query() filtros: FiltrarMarcasVehiculoDto) {
    return this.marcasVehiculoService.findAll(filtros);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateMarcaVehiculoDto: UpdateMarcaVehiculoDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.marcasVehiculoService.update(id, updateMarcaVehiculoDto, tokenPayload?.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentTokenPayload() tokenPayload: any) {
    return this.marcasVehiculoService.remove(id, tokenPayload?.sub);
  }
}
