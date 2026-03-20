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
import { OficialesService } from './oficiales.service';
import { CreateOficialDto } from './dto/create-oficial.dto';
import { UpdateOficialDto } from './dto/update-oficial.dto';
import { FiltrarOficialesDto } from './dto/filtrar-oficiales.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { CurrentUser, CurrentTokenPayload } from '../auth/current-user.decorator';

@Controller('oficiales')
@UseGuards(JwtAuthGuard)
export class OficialesController {
  constructor(private readonly oficialesService: OficialesService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return {
      status: 'OK',
      message: 'Módulo de oficiales funcionando correctamente',
      timestamp: new Date()
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createOficialDto: CreateOficialDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.oficialesService.create(createOficialDto, tokenPayload.sub);
  }

  @Get('activos')
  findAllActivos() {
    return this.oficialesService.findAllActivos();
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.oficialesService.obtenerEstadisticas();
  }

  @Get('numero/:numeroOficial')
  findByNumeroOficial(@Param('numeroOficial') numeroOficial: string) {
    return this.oficialesService.findByNumeroOficial(numeroOficial);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.oficialesService.findOne(id);
  }

  @Get()
  findAll(@Query() filtros: FiltrarOficialesDto) {
    return this.oficialesService.findAll(filtros);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateOficialDto: UpdateOficialDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.oficialesService.update(id, updateOficialDto, tokenPayload.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentTokenPayload() tokenPayload: any) {
    return this.oficialesService.remove(id, tokenPayload.sub);
  }
}
