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
import { RolesService } from './roles.service';
import { CreateRolDto } from './dto/create-rol.dto';
import { UpdateRolDto } from './dto/update-rol.dto';
import { ActualizarJerarquiaDto, FiltrarRolesDto } from './dto/jerarquia-rol.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Public } from '../auth/public.decorator';

@Controller('roles')
@UseGuards(JwtAuthGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return { 
      status: 'OK', 
      message: 'Módulo de roles funcionando correctamente', 
      timestamp: new Date() 
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createRolDto: CreateRolDto) {
    return this.rolesService.create(createRolDto);
  }

  @Get()
  findAll(@Query() filtros: FiltrarRolesDto) {
    return this.rolesService.findAll(filtros);
  }

  @Get('activos')
  findActiveRoles() {
    return this.rolesService.findActiveRoles();
  }

  @Get('categorias')
  obtenerCategorias() {
    return this.rolesService.obtenerCategorias();
  }

  @Get('departamentos')
  obtenerDepartamentos() {
    return this.rolesService.obtenerDepartamentos();
  }

  @Get('niveles')
  obtenerNiveles() {
    return this.rolesService.obtenerNiveles();
  }

  @Get('jerarquia')
  obtenerJerarquia(@Query('departamento') departamento?: string) {
    return this.rolesService.obtenerJerarquia(departamento);
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.rolesService.obtenerEstadisticas();
  }

  @Patch('jerarquia')
  @HttpCode(HttpStatus.OK)
  actualizarJerarquia(@Body() actualizarJerarquiaDto: ActualizarJerarquiaDto) {
    return this.rolesService.actualizarJerarquia(actualizarJerarquiaDto);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateRolDto: UpdateRolDto) {
    return this.rolesService.update(id, updateRolDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.remove(id);
  }
}
