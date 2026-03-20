import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { CurrentUser, CurrentTokenPayload } from '../auth/current-user.decorator';
import { ConceptosAdeudoService } from './conceptos-adeudo.service';
import { CreateConceptoAdeudoDto } from './dto/create-concepto-adeudo.dto';
import { UpdateConceptoAdeudoDto } from './dto/update-concepto-adeudo.dto';
import { FiltrarConceptosAdeudoDto } from './dto/filtrar-conceptos-adeudo.dto';
import { CalcularMontoInputDto } from './dto/calcular-monto.dto';

@Controller('conceptos-adeudo')
@UseGuards(JwtAuthGuard)
export class ConceptosAdeudoController {
  constructor(private readonly conceptosAdeudoService: ConceptosAdeudoService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createConceptoAdeudoDto: CreateConceptoAdeudoDto,
    @CurrentTokenPayload() tokenPayload: any,
  ) {
    return this.conceptosAdeudoService.create(createConceptoAdeudoDto, tokenPayload?.sub);
  }

  @Get()
  async findAll(@Query() filtros: FiltrarConceptosAdeudoDto) {
    return this.conceptosAdeudoService.findAll(filtros);
  }

  @Get('estadisticas')
  async obtenerEstadisticas() {
    return this.conceptosAdeudoService.obtenerEstadisticas();
  }

  @Get('tipo-adeudo/:idTipoAdeudo')
  async findByTipoAdeudo(@Param('idTipoAdeudo', ParseIntPipe) idTipoAdeudo: number) {
    return this.conceptosAdeudoService.findByTipoAdeudo(idTipoAdeudo);
  }

  @Get('periodo/:periodoVigencia')
  async findByPeriodoVigencia(@Param('periodoVigencia') periodoVigencia: string) {
    const periodo = parseInt(periodoVigencia);
    if (isNaN(periodo)) {
      throw new Error('El período de vigencia debe ser un número válido');
    }
    return this.conceptosAdeudoService.findByPeriodoVigencia(periodo);
  }

  @Post(':id/calcular-monto')
  @HttpCode(HttpStatus.OK)
  async calcularMonto(
    @Param('id', ParseIntPipe) id: number,
    @Body() parametros: any,
  ) {
    return this.conceptosAdeudoService.calcularMonto(id, parametros);
  }

  /**
   * Endpoint para calcular montos de múltiples conceptos con descuentos aplicables
   * POST /conceptos-adeudo/calcular-con-descuentos
   */
  @Post('calcular-con-descuentos')
  @HttpCode(HttpStatus.OK)
  async calcularMontoConDescuentos(@Body() input: CalcularMontoInputDto) {
    return this.conceptosAdeudoService.calcularMontoConDescuentos(input);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.conceptosAdeudoService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateConceptoAdeudoDto: UpdateConceptoAdeudoDto,
    @CurrentTokenPayload() tokenPayload: any,
  ) {
    return this.conceptosAdeudoService.update(
      id,
      updateConceptoAdeudoDto,
      tokenPayload?.sub,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number, @CurrentTokenPayload() tokenPayload: any) {
    return this.conceptosAdeudoService.remove(id, tokenPayload?.sub);
  }
}
