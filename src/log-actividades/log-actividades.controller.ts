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
  HttpStatus,
  HttpCode,
  ParseIntPipe,
} from '@nestjs/common';
import { LogActividadesService } from './log-actividades.service';
import { 
  CreateLogActividadDto, 
  UpdateLogActividadDto, 
  FiltrarLogActividadesDto 
} from './dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';

@Controller('log-actividades')
@UseGuards(JwtAuthGuard)
export class LogActividadesController {
  constructor(private readonly logActividadesService: LogActividadesService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return { 
      status: 'OK', 
      message: 'Módulo de log de actividades funcionando correctamente', 
      timestamp: new Date() 
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createLogActividadDto: CreateLogActividadDto) {
    return {
      message: 'Registro de actividad creado exitosamente',
      data: await this.logActividadesService.create(createLogActividadDto),
    };
  }

  @Get()
  async findAll(@Query() filtros: FiltrarLogActividadesDto) {
    const resultado = await this.logActividadesService.findAll(filtros);
    return {
      message: 'Registros de actividades obtenidos exitosamente',
      ...resultado,
    };
  }

  @Get('estadisticas')
  async obtenerEstadisticas(@Query() filtros: { 
    fecha_inicio?: string; 
    fecha_fin?: string; 
    id_usuario?: number; 
    categoria_modulo?: string; 
  }) {
    return {
      message: 'Estadísticas obtenidas exitosamente',
      data: await this.logActividadesService.obtenerEstadisticas(filtros),
    };
  }

  @Get('recientes')
  async obtenerActividadesRecientes(
    @Query('limite') limite?: number,
    @Query('id_usuario') id_usuario?: number,
  ) {
    return {
      message: 'Actividades recientes obtenidas exitosamente',
      data: await this.logActividadesService.obtenerActividadesRecientes(limite, id_usuario),
    };
  }

  @Get('periodo/:periodo')
  async obtenerActividadesPorPeriodo(
    @Param('periodo') periodo: 'hoy' | 'semana' | 'mes' | 'año',
    @Query('id_usuario') id_usuario?: number,
  ) {
    return {
      message: `Actividades del período ${periodo} obtenidas exitosamente`,
      data: await this.logActividadesService.obtenerActividadesPorPeriodo(periodo, id_usuario),
    };
  }

  @Get('usuario/:id_usuario')
  async obtenerActividadesPorUsuario(
    @Param('id_usuario', ParseIntPipe) id_usuario: number,
    @Query() filtros: FiltrarLogActividadesDto,
  ) {
    const filtrosConUsuario = { ...filtros, id_usuario };
    const resultado = await this.logActividadesService.findAll(filtrosConUsuario);
    return {
      message: 'Actividades del usuario obtenidas exitosamente',
      ...resultado,
    };
  }

  @Get('modulo/:id_modulo')
  async obtenerActividadesPorModulo(
    @Param('id_modulo', ParseIntPipe) id_modulo: number,
    @Query() filtros: FiltrarLogActividadesDto,
  ) {
    const filtrosConModulo = { ...filtros, id_modulo };
    const resultado = await this.logActividadesService.findAll(filtrosConModulo);
    return {
      message: 'Actividades del módulo obtenidas exitosamente',
      ...resultado,
    };
  }

  @Get('sesion/:id_sesion')
  async obtenerActividadesPorSesion(
    @Param('id_sesion', ParseIntPipe) id_sesion: number,
    @Query() filtros: FiltrarLogActividadesDto,
  ) {
    const filtrosConSesion = { ...filtros, id_sesion };
    const resultado = await this.logActividadesService.findAll(filtrosConSesion);
    return {
      message: 'Actividades de la sesión obtenidas exitosamente',
      ...resultado,
    };
  }

  @Post('registrar')
  @HttpCode(HttpStatus.CREATED)
  async registrarActividad(@Body() data: {
    id_usuario: number;
    id_modulo_accion: number;
    descripcion: string;
    id_sesion?: number;
    id_rol_utilizado?: number;
    contexto_utilizado?: any;
    recurso_afectado?: string;
    monto_afectado?: number;
    resultado?: string;
    requirio_autorizacion?: boolean;
    autorizado_por?: string;
  }) {
    const { id_usuario, id_modulo_accion, descripcion, ...opciones } = data;
    return {
      message: 'Actividad registrada exitosamente',
      data: await this.logActividadesService.registrarActividad(
        id_usuario,
        id_modulo_accion,
        descripcion,
        opciones,
      ),
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return {
      message: 'Registro de actividad obtenido exitosamente',
      data: await this.logActividadesService.findOne(id),
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateLogActividadDto: UpdateLogActividadDto,
  ) {
    return {
      message: 'Registro de actividad actualizado exitosamente',
      data: await this.logActividadesService.update(id, updateLogActividadDto),
    };
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.logActividadesService.remove(id);
  }
}
