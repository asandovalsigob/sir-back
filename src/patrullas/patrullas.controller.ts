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
import { PatrullasService } from './patrullas.service';
import { CreatePatrullaDto } from './dto/create-patrulla.dto';
import { UpdatePatrullaDto } from './dto/update-patrulla.dto';
import { FiltrarPatrullasDto } from './dto/filtrar-patrullas.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { CurrentUser, CurrentTokenPayload } from '../auth/current-user.decorator';

@Controller('patrullas')
@UseGuards(JwtAuthGuard)
export class PatrullasController {
  constructor(private readonly patrullasService: PatrullasService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return {
      status: 'OK',
      message: 'Módulo de patrullas funcionando correctamente',
      timestamp: new Date()
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createPatrullaDto: CreatePatrullaDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.patrullasService.create(createPatrullaDto, tokenPayload.sub);
  }

  @Get('activas')
  findAllActivas() {
    return this.patrullasService.findAllActivas();
  }

  @Get('modelos')
  obtenerModelos() {
    return this.patrullasService.obtenerModelos();
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.patrullasService.obtenerEstadisticas();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.patrullasService.findOne(id);
  }

  @Get()
  findAll(@Query() filtros: FiltrarPatrullasDto) {
    return this.patrullasService.findAll(filtros);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updatePatrullaDto: UpdatePatrullaDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.patrullasService.update(id, updatePatrullaDto, tokenPayload.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentTokenPayload() tokenPayload: any) {
    return this.patrullasService.remove(id, tokenPayload.sub);
  }
}
