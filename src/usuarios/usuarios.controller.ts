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
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { FiltrarUsuariosDto, AsignarRolDto, CambiarPasswordDto } from './dto/usuario-extra.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { Public } from '../auth/public.decorator';

@Controller('usuarios')
@UseGuards(JwtAuthGuard)
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Public()
  @Get('test/health')
  healthCheck() {
    return { 
      status: 'OK', 
      message: 'Módulo de usuarios funcionando correctamente', 
      timestamp: new Date() 
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createUsuarioDto: CreateUsuarioDto) {
    return this.usuariosService.create(createUsuarioDto);
  }

  @Get()
  findAll(@Query() filtros: FiltrarUsuariosDto) {
    return this.usuariosService.findAll(filtros);
  }

  @Get('activos')
  findActiveUsers() {
    return this.usuariosService.findActiveUsers();
  }

  @Get('departamentos')
  obtenerDepartamentos() {
    return this.usuariosService.obtenerDepartamentos();
  }

  @Get('puestos')
  obtenerPuestos() {
    return this.usuariosService.obtenerPuestos();
  }

  @Get('estadisticas')
  obtenerEstadisticas() {
    return this.usuariosService.obtenerEstadisticas();
  }

  @Get('perfil')
  obtenerPerfil(@CurrentUser() usuario: any) {
    return this.usuariosService.findOne(usuario.id_usuario);
  }

  @Get('perfil/roles-permisos')
  obtenerRolesYPermisosPerfil(@CurrentUser() usuario: any) {
    return this.usuariosService.obtenerRolesYPermisos(usuario.id_usuario);
  }

  @Patch('perfil')
  actualizarPerfil(@CurrentUser() usuario: any, @Body() updateUsuarioDto: UpdateUsuarioDto) {
    return this.usuariosService.update(usuario.id_usuario, updateUsuarioDto);
  }

  @Patch('perfil/password')
  @HttpCode(HttpStatus.OK)
  cambiarPasswordPerfil(@CurrentUser() usuario: any, @Body() cambiarPasswordDto: CambiarPasswordDto) {
    return this.usuariosService.cambiarPassword(usuario.id_usuario, cambiarPasswordDto, usuario.id_usuario);
  }

  @Post(':id/roles')
  @HttpCode(HttpStatus.CREATED)
  asignarRol(@Param('id', ParseIntPipe) id: number, @Body() asignarRolDto: AsignarRolDto) {
    return this.usuariosService.asignarRol(id, asignarRolDto);
  }

  @Delete(':id/roles/:rolId')
  @HttpCode(HttpStatus.OK)
  removerRol(@Param('id', ParseIntPipe) id: number, @Param('rolId', ParseIntPipe) rolId: number) {
    return this.usuariosService.removerRol(id, rolId);
  }

  @Patch(':id/password')
  @HttpCode(HttpStatus.OK)
  cambiarPassword(@Param('id', ParseIntPipe) id: number, @Body() cambiarPasswordDto: CambiarPasswordDto, @CurrentUser() usuario: any) {
    return this.usuariosService.cambiarPassword(id, cambiarPasswordDto, usuario.id_usuario);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.findOne(id);
  }

  @Get(':id/roles-permisos')
  obtenerRolesYPermisos(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.obtenerRolesYPermisos(id);
  }

  @Get(':idUsuario/rol/:idRol/permisos-rutas')
  getPermisosYRutasDelRol(
    @Param('idUsuario', ParseIntPipe) idUsuario: number,
    @Param('idRol', ParseIntPipe) idRol: number
  ) {
    return this.usuariosService.getPermisosYRutasDelRol(idUsuario, idRol);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateUsuarioDto: UpdateUsuarioDto) {
    return this.usuariosService.update(id, updateUsuarioDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.remove(id);
  }
}
