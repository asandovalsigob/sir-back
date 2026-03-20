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
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';
import { ContribuyentesService } from './contribuyentes.service';
import { CreateContribuyenteDto } from './dto/create-contribuyente.dto';
import { UpdateContribuyenteDto } from './dto/update-contribuyente.dto';

@Controller('contribuyentes')
@UseGuards(JwtAuthGuard)
export class ContribuyentesController {
  constructor(private readonly contribuyentesService: ContribuyentesService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return { 
      status: 'OK', 
      message: 'Módulo de contribuyentes funcionando correctamente', 
      timestamp: new Date() 
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createContribuyenteDto: CreateContribuyenteDto) {
    return this.contribuyentesService.create(createContribuyenteDto);
  }

  @Get()
  findAll(
    @Query('nombre') nombre?: string,
    @Query('rfc') rfc?: string,
    @Query('curp') curp?: string,
    @Query('razonSocial') razonSocial?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    return this.contribuyentesService.findAll({ nombre, rfc, curp, razonSocial, page, pageSize });
  }

  @Get('activos')
  findActive() {
    return this.contribuyentesService.findActive();
  }

  @Get('rfc/:rfc')
  findByRfc(@Param('rfc') rfc: string) {
    return this.contribuyentesService.findByRfc(rfc);
  }

  @Get('curp/:curp')
  findByCurp(@Param('curp') curp: string) {
    return this.contribuyentesService.findByCurp(curp);
  }

  @Get('buscar-nombre')
  findByNombre(@Query('nombre') nombre: string) {
    return this.contribuyentesService.findByNombre(nombre);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.contribuyentesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateContribuyenteDto: UpdateContribuyenteDto,
  ) {
    return this.contribuyentesService.update(id, updateContribuyenteDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.contribuyentesService.remove(id);
  }
}