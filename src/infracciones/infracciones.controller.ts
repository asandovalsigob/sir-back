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
import { InfraccionesService } from './infracciones.service';
import { CreateInfraccionDto } from './dto/create-infraccion.dto';
import { UpdateInfraccionDto } from './dto/update-infraccion.dto';
import { FiltrarInfraccionesDto } from './dto/filtrar-infracciones.dto';
import { LogActivity, NoAudit, AdminActivity } from '../log-actividades';

@Controller('infracciones')
@UseGuards(JwtAuthGuard)
export class InfraccionesController {
  constructor(private readonly infraccionesService: InfraccionesService) {}

  @NoAudit()
  @Public()
  @Get('test/health')
  healthCheck() {
    return {
      status: 'OK',
      message: 'Módulo de infracciones funcionando correctamente',
      timestamp: new Date()
    };
  }

  @LogActivity({ 
    action: 'consulta_publica_infraccion',
    description: 'Consulta pública de infracciones por folio o placa',
    trackMoney: false,
    includeBody: false,
    includeQuery: true,
    isCritical: false,
    requiresAuthorization: false
  })
  @Public()
  @Get('consulta-publica')
  consultaPublica(
    @Query('folio') folio?: string,
    @Query('folioBoleta') folioBoleta?: string,
    @Query('placa') placa?: string,
  ) {
    return this.infraccionesService.consultaPublicaPorFolioYPlaca(folio, folioBoleta, placa);
  }

  @LogActivity({ 
    action: 'crear_infraccion',
    description: 'Registro de nueva infracción de tránsito',
    trackMoney: true,
    includeBody: true,
    isCritical: true,
    requiresAuthorization: true,
    customFields: {
      ticketNumberField: 'folio',
      customerNameField: 'nombreInfractor'
    }
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createInfraccionDto: CreateInfraccionDto) {
    return this.infraccionesService.create(createInfraccionDto);
  }

  @LogActivity({ 
    action: 'listar_infracciones',
    description: 'Listado de infracciones con filtros',
    trackMoney: false,
    includeBody: false,
    includeQuery: true,
    isCritical: false
  })
  @Get()
  findAll(@Query() filtros: FiltrarInfraccionesDto) {
    return this.infraccionesService.findAll(filtros);
  }

  @LogActivity({ 
    action: 'obtener_estadisticas_infracciones',
    description: 'Generación de estadísticas de infracciones',
    trackMoney: false,
    includeBody: false,
    includeQuery: true,
    isCritical: false,
    requiresAuthorization: true
  })
  @Get('estadisticas')
  getEstadisticas() {
    return this.infraccionesService.getEstadisticas();
  }

  @LogActivity({ 
    action: 'obtener_dashboard_infracciones',
    description: 'Obtención de estadísticas completas para dashboard',
    trackMoney: false,
    includeBody: false,
    isCritical: false,
    requiresAuthorization: true
  })
  @Get('dashboard/stats')
  getDashboardStats() {
    return this.infraccionesService.getDashboardStats();
  }

  @LogActivity({ 
    action: 'buscar_infraccion_folio',
    description: 'Búsqueda de infracción por número de folio',
    trackMoney: false,
    includeBody: false,
    includeQuery: true,
    isCritical: false
  })
  @Get('folio/:folio')
  findByFolio(@Param('folio') folio: string) {
    return this.infraccionesService.findByFolio(folio);
  }

  @LogActivity({ 
    action: 'buscar_infracciones_placa',
    description: 'Búsqueda de infracciones por placa vehicular',
    trackMoney: false,
    includeBody: false,
    includeQuery: true,
    isCritical: false
  })
  @Get('placa/:placa')
  buscarPorPlaca(@Param('placa') placa: string) {
    return this.infraccionesService.buscarPorPlaca(placa);
  }

  @LogActivity({ 
    action: 'listar_infracciones_contribuyente',
    description: 'Consulta de infracciones por contribuyente',
    trackMoney: false,
    includeBody: false,
    includeQuery: true,
    isCritical: false
  })
  @Get('contribuyente/:idContribuyente')
  findByContribuyente(
    @Param('idContribuyente', ParseIntPipe) idContribuyente: number,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.infraccionesService.findByContribuyente(idContribuyente, page, limit);
  }

  @AdminActivity('cancelar_infraccion', 'Cancelación administrativa de infracción')
  @Post(':id/cancelar')
  @HttpCode(HttpStatus.OK)
  cancelarInfraccion(
    @Param('id', ParseIntPipe) id: number,
    @Body('motivo') motivo: string,
    @Body('idUsuarioCancelo', ParseIntPipe) idUsuarioCancelo: number,
  ) {
    return this.infraccionesService.cancelarInfraccion(id, motivo, idUsuarioCancelo);
  }

  @LogActivity({ 
    action: 'consultar_infraccion',
    description: 'Consulta de detalle de infracción',
    trackMoney: false,
    includeBody: false,
    isCritical: false
  })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.infraccionesService.findOne(id);
  }

  @LogActivity({ 
    action: 'actualizar_infraccion',
    description: 'Actualización de datos de infracción',
    trackMoney: true,
    includeBody: true,
    isCritical: true,
    requiresAuthorization: true
  })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateInfraccionDto: UpdateInfraccionDto,
  ) {
    return this.infraccionesService.update(id, updateInfraccionDto);
  }

  @AdminActivity('eliminar_infraccion', 'Eliminación permanente de infracción')
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.infraccionesService.remove(id);
  }
}