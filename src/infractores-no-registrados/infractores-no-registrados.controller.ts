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
} from '@nestjs/common';
import { InfractoresNoRegistradosService } from './infractores-no-registrados.service';
import { CreateInfractorNoRegistradoDto } from './dto/create-infractor-no-registrado.dto';
import { UpdateInfractorNoRegistradoDto } from './dto/update-infractor-no-registrado.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';

@Controller('infractores-no-registrados')
@UseGuards(JwtAuthGuard)
export class InfractoresNoRegistradosController {
  constructor(private readonly infractoresNoRegistradosService: InfractoresNoRegistradosService) {}

  @Post()
  create(@Body() createInfractorNoRegistradoDto: CreateInfractorNoRegistradoDto) {
    return this.infractoresNoRegistradosService.create(createInfractorNoRegistradoDto);
  }

  @Get()
  findAll(
    @Query('nombre') nombre?: string,
    @Query('curp') curp?: string,
    @Query('rfc') rfc?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    return this.infractoresNoRegistradosService.findAll({ nombre, curp, rfc, page, pageSize });
  }

  @Get('estadisticas')
  @Public()
  obtenerEstadisticas() {
    return this.infractoresNoRegistradosService.obtenerEstadisticas();
  }

  @Get('buscar-por-nombre')
  @Public()
  searchByName(@Query('nombre') nombre: string) {
    if (!nombre || nombre.trim().length < 2) {
      return {
        message: 'El parámetro nombre debe tener al menos 2 caracteres',
        resultados: []
      };
    }
    return this.infractoresNoRegistradosService.searchByName(nombre.trim());
  }

  @Get('buscar-por-identificacion')
  @Public()
  findByIdentificacion(
    @Query('tipo') tipoIdentificacion: string,
    @Query('numero') numeroIdentificacion: string
  ) {
    if (!tipoIdentificacion || !numeroIdentificacion) {
      return {
        message: 'Se requieren los parámetros tipo y numero',
        resultados: []
      };
    }
    return this.infractoresNoRegistradosService.findByIdentificacion(tipoIdentificacion, numeroIdentificacion);
  }

  @Get('test/health')
  @Public()
  testHealth() {
    return {
      status: 'ok',
      message: 'Módulo de Infractores No Registrados funcionando correctamente',
      timestamp: new Date().toISOString(),
      endpoints: {
        create: 'POST /infractores-no-registrados',
        findAll: 'GET /infractores-no-registrados',
        findOne: 'GET /infractores-no-registrados/:id',
        update: 'PATCH /infractores-no-registrados/:id',
        remove: 'DELETE /infractores-no-registrados/:id',
        estadisticas: 'GET /infractores-no-registrados/estadisticas',
        buscarPorNombre: 'GET /infractores-no-registrados/buscar-por-nombre?nombre=...',
        buscarPorId: 'GET /infractores-no-registrados/buscar-por-identificacion?tipo=...&numero=...',
      }
    };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.infractoresNoRegistradosService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateInfractorNoRegistradoDto: UpdateInfractorNoRegistradoDto,
  ) {
    return this.infractoresNoRegistradosService.update(id, updateInfractorNoRegistradoDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.infractoresNoRegistradosService.remove(id);
  }
}
