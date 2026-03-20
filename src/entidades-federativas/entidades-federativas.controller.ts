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
import { EntidadesFederativasService } from './entidades-federativas.service';
import { CreateEntidadFederativaDto } from './dto/create-entidad-federativa.dto';
import { UpdateEntidadFederativaDto } from './dto/update-entidad-federativa.dto';
import { FiltrarEntidadesFederativasDto } from './dto/filtrar-entidades-federativas.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { CurrentTokenPayload } from '../auth/current-user.decorator';

@Controller('entidades-federativas')
@UseGuards(JwtAuthGuard)
export class EntidadesFederativasController {
  constructor(private readonly entidadesFederativasService: EntidadesFederativasService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return {
      status: 'OK',
      message: 'Módulo de entidades federativas funcionando correctamente',
      timestamp: new Date()
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createEntidadFederativaDto: CreateEntidadFederativaDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.entidadesFederativasService.create(createEntidadFederativaDto, tokenPayload.sub);
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.entidadesFederativasService.obtenerEstadisticas();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.entidadesFederativasService.findOne(id);
  }

  @Get()
  findAll(@Query() filtros: FiltrarEntidadesFederativasDto) {
    return this.entidadesFederativasService.findAll(filtros);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateEntidadFederativaDto: UpdateEntidadFederativaDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.entidadesFederativasService.update(id, updateEntidadFederativaDto, tokenPayload.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentTokenPayload() tokenPayload: any) {
    return this.entidadesFederativasService.remove(id, tokenPayload.sub);
  }
}
