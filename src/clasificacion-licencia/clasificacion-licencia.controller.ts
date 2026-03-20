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
import { ClasificacionLicenciaService } from './clasificacion-licencia.service';
import { CreateClasificacionLicenciaDto } from './dto/create-clasificacion-licencia.dto';
import { UpdateClasificacionLicenciaDto } from './dto/update-clasificacion-licencia.dto';
import { FiltrarClasificacionLicenciaDto } from './dto/filtrar-clasificacion-licencia.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { CurrentTokenPayload } from '../auth/current-user.decorator';

@Controller('clasificacion-licencia')
@UseGuards(JwtAuthGuard)
export class ClasificacionLicenciaController {
  constructor(private readonly clasificacionLicenciaService: ClasificacionLicenciaService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return {
      status: 'OK',
      message: 'Módulo de clasificación de licencia funcionando correctamente',
      timestamp: new Date(),
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createDto: CreateClasificacionLicenciaDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.clasificacionLicenciaService.create(createDto, tokenPayload.sub);
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.clasificacionLicenciaService.obtenerEstadisticas();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clasificacionLicenciaService.findOne(id);
  }

  @Get()
  findAll(@Query() filtros: FiltrarClasificacionLicenciaDto) {
    return this.clasificacionLicenciaService.findAll(filtros);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateClasificacionLicenciaDto,
    @CurrentTokenPayload() tokenPayload: any,
  ) {
    return this.clasificacionLicenciaService.update(id, updateDto, tokenPayload.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentTokenPayload() tokenPayload: any) {
    return this.clasificacionLicenciaService.remove(id, tokenPayload.sub);
  }
}
