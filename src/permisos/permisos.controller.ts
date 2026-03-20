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
import { PermisosService } from './permisos.service';
import { CreatePermisoDto } from './dto/create-permiso.dto';
import { UpdatePermisoDto } from './dto/update-permiso.dto';
import { FiltrarPermisosDto } from './dto/filtrar-permisos.dto';
import { AsignarPermisoMasivoDto } from './dto/asignar-permiso-masivo.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';

@Controller('permisos')
@UseGuards(JwtAuthGuard)
export class PermisosController {
  constructor(private readonly permisosService: PermisosService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return { 
      status: 'OK', 
      message: 'Módulo de permisos funcionando correctamente', 
      timestamp: new Date() 
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createPermisoDto: CreatePermisoDto) {
    return {
      message: 'Permiso creado exitosamente',
      data: await this.permisosService.create(createPermisoDto),
    };
  }

  @Post('asignar-masivo')
  @HttpCode(HttpStatus.CREATED)
  async asignarMasivo(@Body() asignarPermisoMasivoDto: AsignarPermisoMasivoDto) {
    return {
      message: 'Permisos asignados masivamente',
      data: await this.permisosService.asignarMasivo(asignarPermisoMasivoDto),
    };
  }

  @Get()
  async findAll(@Query() filtros: FiltrarPermisosDto) {
    return {
      message: 'Permisos obtenidos exitosamente',
      data: await this.permisosService.findAll(filtros),
    };
  }

  @Get('estadisticas')
  async obtenerEstadisticas() {
    return {
      message: 'Estadísticas obtenidas exitosamente',
      data: await this.permisosService.obtenerEstadisticas(),
    };
  }

  @Get('matriz-permisos')
  async obtenerMatrizPermisos(
    @Query('categoria') categoria?: string,
    @Query('departamento') departamento?: string,
  ) {
    const filtros = {};
    if (categoria) filtros['categoria'] = categoria;
    if (departamento) filtros['departamento'] = departamento;

    return {
      message: 'Matriz de permisos obtenida exitosamente',
      data: await this.permisosService.obtenerMatrizPermisos(filtros),
    };
  }

  @Get('rol/:idRol')
  async findByRol(@Param('idRol', ParseIntPipe) idRol: number) {
    return {
      message: 'Permisos del rol obtenidos exitosamente',
      data: await this.permisosService.findByRol(idRol),
    };
  }

  @Get('usuario/:idUsuario/efectivos')
  async findPermisosEfectivosUsuario(@Param('idUsuario', ParseIntPipe) idUsuario: number) {
    return {
      message: 'Permisos efectivos del usuario obtenidos exitosamente',
      data: await this.permisosService.findPermisosEfectivosUsuario(idUsuario),
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return {
      message: 'Permiso obtenido exitosamente',
      data: await this.permisosService.findOne(id),
    };
  }

  @Patch(':id')
  async update(
  @Param('id', ParseIntPipe) id: number,
    @Body() updatePermisoDto: UpdatePermisoDto,
  ) {
    return {
      message: 'Permiso actualizado exitosamente',
      data: await this.permisosService.update(id, updatePermisoDto),
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.permisosService.remove(id);
  }
}
