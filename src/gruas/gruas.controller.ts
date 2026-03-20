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
import { GruasService } from './gruas.service';
import { CreateGruaDto } from './dto/create-grua.dto';
import { UpdateGruaDto } from './dto/update-grua.dto';
import { FiltrarGruasDto } from './dto/filtrar-gruas.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { CurrentTokenPayload } from '../auth/current-user.decorator';

@Controller('gruas')
@UseGuards(JwtAuthGuard)
export class GruasController {
  constructor(private readonly gruasService: GruasService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return {
      status: 'OK',
      message: 'Módulo de grúas funcionando correctamente',
      timestamp: new Date()
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createGruaDto: CreateGruaDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.gruasService.create(createGruaDto, tokenPayload.sub);
  }

  @Get('operadores')
  obtenerOperadores() {
    return this.gruasService.obtenerOperadores();
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.gruasService.obtenerEstadisticas();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.gruasService.findOne(id);
  }

  @Get()
  findAll(@Query() filtros: FiltrarGruasDto) {
    return this.gruasService.findAll(filtros);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateGruaDto: UpdateGruaDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.gruasService.update(id, updateGruaDto, tokenPayload.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentTokenPayload() tokenPayload: any) {
    return this.gruasService.remove(id, tokenPayload.sub);
  }
}
