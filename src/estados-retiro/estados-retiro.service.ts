import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateEstadosRetiroDto } from './dto/create-estados-retiro.dto';
import { UpdateEstadosRetiroDto } from './dto/update-estados-retiro.dto';

@Injectable()
export class EstadosRetiroService {
  constructor(private prisma: PrismaService) {}

  async create(createEstadosRetiroDto: CreateEstadosRetiroDto) {
    // Verificar que el código no exista
    const existingCodigo = await this.prisma.estados_retiro.findUnique({
      where: { codigo: createEstadosRetiroDto.codigo },
    });

    if (existingCodigo) {
      throw new ConflictException('Ya existe un estado de retiro con este código');
    }

    const estadoRetiro = await this.prisma.estados_retiro.create({
      data: {
        codigo: createEstadosRetiroDto.codigo,
        nombre: createEstadosRetiroDto.nombre,
        descripcion: createEstadosRetiroDto.descripcion,
        activo: createEstadosRetiroDto.activo ?? true,
        idUsuarioCreacion: createEstadosRetiroDto.idUsuarioCreacion,
      },
    });

    return estadoRetiro;
  }

  async findAll() {
    const estadosRetiro = await this.prisma.estados_retiro.findMany({
      orderBy: { nombre: 'asc' },
    });

    return estadosRetiro;
  }

  async findActivos() {
    const estadosRetiro = await this.prisma.estados_retiro.findMany({
      where: { activo: true },
      orderBy: { nombre: 'asc' },
    });

    return estadosRetiro;
  }

  async findOne(id: number) {
    const estadoRetiro = await this.prisma.estados_retiro.findUnique({
      where: { idEstadoRetiro: id },
    });

    if (!estadoRetiro) {
      throw new NotFoundException('Estado de retiro no encontrado');
    }

    return estadoRetiro;
  }

  async findByCodigo(codigo: string) {
    const estadoRetiro = await this.prisma.estados_retiro.findUnique({
      where: { codigo },
    });

    if (!estadoRetiro) {
      throw new NotFoundException('Estado de retiro no encontrado');
    }

    return estadoRetiro;
  }

  async update(id: number, updateEstadosRetiroDto: UpdateEstadosRetiroDto) {
    // Verificar que existe
    const existingEstado = await this.prisma.estados_retiro.findUnique({
      where: { idEstadoRetiro: id },
    });

    if (!existingEstado) {
      throw new NotFoundException('Estado de retiro no encontrado');
    }

    // Verificar código único si se está actualizando
    if (updateEstadosRetiroDto.codigo && updateEstadosRetiroDto.codigo !== existingEstado.codigo) {
      const existingCodigo = await this.prisma.estados_retiro.findUnique({
        where: { codigo: updateEstadosRetiroDto.codigo },
      });

      if (existingCodigo) {
        throw new ConflictException('Ya existe un estado de retiro con este código');
      }
    }

    const estadoRetiro = await this.prisma.estados_retiro.update({
      where: { idEstadoRetiro: id },
      data: {
        ...(updateEstadosRetiroDto.codigo !== undefined && { codigo: updateEstadosRetiroDto.codigo }),
        ...(updateEstadosRetiroDto.nombre !== undefined && { nombre: updateEstadosRetiroDto.nombre }),
        ...(updateEstadosRetiroDto.descripcion !== undefined && { descripcion: updateEstadosRetiroDto.descripcion }),
        ...(updateEstadosRetiroDto.activo !== undefined && { activo: updateEstadosRetiroDto.activo }),
        ...(updateEstadosRetiroDto.idUsuarioUltimaActualizacion !== undefined && {
          idUsuarioUltimaActualizacion: updateEstadosRetiroDto.idUsuarioUltimaActualizacion,
        }),
        fechaUltimaActualizacion: new Date(),
      },
    });

    return estadoRetiro;
  }

  async remove(id: number) {
    const estadoRetiro = await this.prisma.estados_retiro.findUnique({
      where: { idEstadoRetiro: id },
    });

    if (!estadoRetiro) {
      throw new NotFoundException('Estado de retiro no encontrado');
    }

    // Realizar soft delete
    const estadoEliminado = await this.prisma.estados_retiro.update({
      where: { idEstadoRetiro: id },
      data: { activo: false },
    });

    return {
      message: 'Estado de retiro eliminado correctamente',
      estado: estadoEliminado,
    };
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.estados_retiro.count();
    const activos = await this.prisma.estados_retiro.count({ where: { activo: true } });
    const inactivos = total - activos;

    return {
      total,
      activos,
      inactivos,
    };
  }
}

