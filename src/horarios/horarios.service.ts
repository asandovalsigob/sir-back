import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateHorarioDto } from './dto/create-horario.dto';
import { UpdateHorarioDto } from './dto/update-horario.dto';
import { FiltrarHorariosDto } from './dto/filtrar-horarios.dto';

@Injectable()
export class HorariosService {
  constructor(
    private prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(createHorarioDto: CreateHorarioDto) {
    const codigo = await this.codigoGenerator.generarCodigo('horarios');

    const horario = await this.prisma.horarios.create({
      data: {
        codigo,
        nombre: createHorarioDto.nombre,
        descripcion: createHorarioDto.descripcion,
        horario_semanal: createHorarioDto.horario_semanal,
        tipo_horario: createHorarioDto.tipo_horario,
        aplica_a_tipo: createHorarioDto.aplica_a_tipo,
        activo: createHorarioDto.activo ?? true,
      },
    });

    return horario;
  }

  async findAll(filtros?: FiltrarHorariosDto) {
    const where: any = {};

    // Construir filtros dinámicos
    if (filtros) {
      if (filtros.nombre) {
        where.nombre = {
          contains: filtros.nombre,
          mode: 'insensitive',
        };
      }

      if (filtros.codigo) {
        where.codigo = {
          contains: filtros.codigo,
          mode: 'insensitive',
        };
      }

      if (filtros.tipo_horario) {
        where.tipo_horario = filtros.tipo_horario;
      }

      if (filtros.aplica_a_tipo) {
        where.aplica_a_tipo = filtros.aplica_a_tipo;
      }

      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }
    }

    return this.prisma.horarios.findMany({
      where,
      orderBy: { fecha_creacion: 'desc' },
      include: {
        _count: {
          select: {
            usuarios: true,
            usuario_roles: true,
          },
        },
      },
    });
  }

  async findOne(id: number) {
    const horario = await this.prisma.horarios.findUnique({
      where: { id_horario: id },
      include: {
        usuarios: {
          select: {
            id_usuario: true,
            nombre: true,
            apellido_paterno: true,
            apellido_materno: true,
            numero_empleado: true,
            departamento: true,
            puesto: true,
          },
        },
        usuario_roles: {
          select: {
            id_usuario_rol: true,
            usuarios: {
              select: {
                id_usuario: true,
                nombre: true,
                apellido_paterno: true,
                apellido_materno: true,
                numero_empleado: true,
                departamento: true,
                puesto: true,
              },
            },
            roles: {
              select: {
                id_rol: true,
                nombre: true,
                codigo: true,
              },
            },
          },
        },
        _count: {
          select: {
            usuarios: true,
            usuario_roles: true,
          },
        },
      },
    });

    if (!horario) {
      throw new NotFoundException('Horario no encontrado');
    }

    return horario;
  }

  async update(id: number, updateHorarioDto: UpdateHorarioDto) {
    const horarioExistente = await this.prisma.horarios.findUnique({
      where: { id_horario: id },
    });

    if (!horarioExistente) {
      throw new NotFoundException('Horario no encontrado');
    }

    const horario = await this.prisma.horarios.update({
      where: { id_horario: id },
      data: {
        ...(updateHorarioDto.nombre && { nombre: updateHorarioDto.nombre }),
        ...(updateHorarioDto.descripcion !== undefined && { descripcion: updateHorarioDto.descripcion }),
        ...(updateHorarioDto.horario_semanal && { horario_semanal: updateHorarioDto.horario_semanal }),
        ...(updateHorarioDto.tipo_horario !== undefined && { tipo_horario: updateHorarioDto.tipo_horario }),
        ...(updateHorarioDto.aplica_a_tipo !== undefined && { aplica_a_tipo: updateHorarioDto.aplica_a_tipo }),
        ...(updateHorarioDto.activo !== undefined && { activo: updateHorarioDto.activo }),
      },
    });

    return horario;
  }

  async remove(id: number) {
    const horario = await this.prisma.horarios.findUnique({
      where: { id_horario: id },
      include: {
        _count: {
          select: {
            usuarios: true,
            usuario_roles: true,
          },
        },
      },
    });

    if (!horario) {
      throw new NotFoundException('Horario no encontrado');
    }

    // Verificar si el horario está siendo usado por usuarios
    if (horario._count.usuarios > 0 || horario._count.usuario_roles > 0) {
      // Realizar soft delete marcando como inactivo
      const horarioEliminado = await this.prisma.horarios.update({
        where: { id_horario: id },
        data: { activo: false },
      });

      return {
        message: 'Horario desactivado correctamente (está siendo usado por usuarios)',
        horario: horarioEliminado,
      };
    } else {
      // Si no está siendo usado, se puede eliminar físicamente
      await this.prisma.horarios.delete({
        where: { id_horario: id },
      });

      return {
        message: 'Horario eliminado correctamente',
        horario,
      };
    }
  }

  async findActiveHorarios() {
    return this.prisma.horarios.findMany({
      where: { activo: true },
      orderBy: { nombre: 'asc' },
      select: {
        id_horario: true,
        codigo: true,
        nombre: true,
        descripcion: true,
        tipo_horario: true,
        aplica_a_tipo: true,
        horario_semanal: true,
      },
    });
  }

  async findByTipo(tipo: string) {
    return this.prisma.horarios.findMany({
      where: {
        activo: true,
        OR: [
          { tipo_horario: tipo },
          { aplica_a_tipo: tipo },
        ],
      },
      orderBy: { nombre: 'asc' },
    });
  }

  async getHorarioUsage(id: number) {
    const horario = await this.prisma.horarios.findUnique({
      where: { id_horario: id },
    });

    if (!horario) {
      throw new NotFoundException('Horario no encontrado');
    }

    const usuariosBase = await this.prisma.usuarios.count({
      where: { id_horario_base: id },
    });

    const usuariosEspecifico = await this.prisma.usuario_roles.count({
      where: { id_horario_especifico: id },
    });

    return {
      horario: {
        id_horario: horario.id_horario,
        codigo: horario.codigo,
        nombre: horario.nombre,
      },
      uso: {
        usuarios_base: usuariosBase,
        usuarios_especifico: usuariosEspecifico,
        total: usuariosBase + usuariosEspecifico,
      },
    };
  }
}
