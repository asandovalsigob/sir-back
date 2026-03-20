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
import { ObjetosRetiroService } from './objetos-retiro.service';
import { CreateObjetoRetiroDto } from './dto/create-objeto-retiro.dto';
import { UpdateObjetoRetiroDto } from './dto/update-objeto-retiro.dto';
import { FiltrarObjetosRetiroDto } from './dto/filtrar-objetos-retiro.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { CurrentUser, CurrentTokenPayload } from '../auth/current-user.decorator';

@Controller('objetos-retiro')
@UseGuards(JwtAuthGuard)
export class ObjetosRetiroController {
  constructor(private readonly objetosRetiroService: ObjetosRetiroService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return {
      status: 'OK',
      message: 'Módulo de objetos de retiro funcionando correctamente',
      timestamp: new Date()
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createObjetoRetiroDto: CreateObjetoRetiroDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.objetosRetiroService.create(createObjetoRetiroDto, tokenPayload?.sub);
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.objetosRetiroService.obtenerEstadisticas();
  }

  @Get('por-caracteristicas')
  findByCaracteristicas(
    @Query('requiereYarda') requiereYarda?: string,
    @Query('requiereGrua') requiereGrua?: string,
    @Query('requiereInventario') requiereInventario?: string
  ) {
    const yarda = requiereYarda === 'true' ? true : requiereYarda === 'false' ? false : undefined;
    const grua = requiereGrua === 'true' ? true : requiereGrua === 'false' ? false : undefined;
    const inventario = requiereInventario === 'true' ? true : requiereInventario === 'false' ? false : undefined;
    
    return this.objetosRetiroService.findByCaracteristicas(yarda, grua, inventario);
  }

  @Get(':id/requisitos')
  obtenerRequisitos(@Param('id', ParseIntPipe) id: number) {
    return this.objetosRetiroService.obtenerRequisitos(id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.objetosRetiroService.findOne(id);
  }

  @Get()
  findAll(@Query() filtros: FiltrarObjetosRetiroDto) {
    return this.objetosRetiroService.findAll(filtros);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateObjetoRetiroDto: UpdateObjetoRetiroDto, @CurrentTokenPayload() tokenPayload: any) {
    return this.objetosRetiroService.update(id, updateObjetoRetiroDto, tokenPayload?.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentTokenPayload() tokenPayload: any) {
    return this.objetosRetiroService.remove(id, tokenPayload?.sub);
  }
}
