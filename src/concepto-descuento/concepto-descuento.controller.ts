import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ConceptoDescuentoService } from './concepto-descuento.service';
import { CreateConceptoDescuentoDto } from './dto/create-concepto-descuento.dto';
import { UpdateConceptoDescuentoDto } from './dto/update-concepto-descuento.dto';
import { FiltrarConceptoDescuentoDto } from './dto/filtrar-concepto-descuento.dto';

@Controller('concepto-descuento')
export class ConceptoDescuentoController {
  constructor(
    private readonly conceptoDescuentoService: ConceptoDescuentoService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createConceptoDescuentoDto: CreateConceptoDescuentoDto) {
    return this.conceptoDescuentoService.create(createConceptoDescuentoDto);
  }

  @Get()
  findAll(@Query() filtros: FiltrarConceptoDescuentoDto) {
    return this.conceptoDescuentoService.findAll(filtros);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.conceptoDescuentoService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateConceptoDescuentoDto: UpdateConceptoDescuentoDto,
  ) {
    return this.conceptoDescuentoService.update(id, updateConceptoDescuentoDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.conceptoDescuentoService.remove(id);
  }
}
