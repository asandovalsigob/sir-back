import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateGruaDto } from './dto/create-grua.dto';
import { UpdateGruaDto } from './dto/update-grua.dto';
import { FiltrarGruasDto } from './dto/filtrar-gruas.dto';

@Injectable()
export class GruasService {
  constructor(private prisma: PrismaService) {}

  async create(createGruaDto: CreateGruaDto, idUsuarioCreacion: number) {
    // Verificar que el código no exista
    const existingGrua = await this.prisma.gruas.findUnique({
      where: { codigo: createGruaDto.codigo },
    });

    if (existingGrua) {
      throw new ConflictException('Ya existe una grúa con este código');
    }

    // Verificar que las placas no existan (si se proporcionan)
    if (createGruaDto.placas) {
      const existingPlacas = await this.prisma.gruas.findFirst({
        where: { placas: createGruaDto.placas },
      });

      if (existingPlacas) {
        throw new ConflictException('Ya existe una grúa con estas placas');
      }
    }

    // Crear la grúa
    const grua = await this.prisma.gruas.create({
      data: {
        codigo: createGruaDto.codigo,
        nombre: createGruaDto.nombre,
        placas: createGruaDto.placas,
        operador: createGruaDto.operador,
        telefono: createGruaDto.telefono,
        capacidadToneladas: createGruaDto.capacidadToneladas,
        tarifaServicio: createGruaDto.tarifaServicio,
        activo: createGruaDto.activo ?? true,
        idUsuarioCreacion,
      },
    });

    return grua;
  }

  async findAll(filtros?: FiltrarGruasDto) {
    const where: any = {};

    if (filtros) {
      if (filtros.codigo) {
        where.codigo = { contains: filtros.codigo, mode: 'insensitive' };
      }
      if (filtros.nombre) {
        where.nombre = { contains: filtros.nombre, mode: 'insensitive' };
      }
      if (filtros.placas) {
        where.placas = { contains: filtros.placas, mode: 'insensitive' };
      }
      if (filtros.operador) {
        where.operador = { contains: filtros.operador, mode: 'insensitive' };
      }
      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }
    }

    const gruas = await this.prisma.gruas.findMany({
      where,
      orderBy: [
        { codigo: 'asc' }
      ],
      include: {
        _count: {
          select: {
            retiros: true,
          },
        },
      },
    });

    return gruas;
  }

  async findOne(id: number) {
    const grua = await this.prisma.gruas.findUnique({
      where: { idGrua: id },
      include: {
        retiros: {
          take: 10,
          orderBy: { fechaRetiro: 'desc' },
          select: {
            idRetiro: true,
            folioRetiro: true,
            fechaRetiro: true,
            estadoRetiro: true,
            infracciones: {
              select: {
                folio: true,
                fechaHora: true,
                contribuyentes: {
                  select: {
                    nombre: true,
                    apellidoPaterno: true,
                    apellidoMaterno: true,
                    razonSocial: true,
                  },
                },
              },
            },
          },
        },
        _count: {
          select: {
            retiros: true,
          },
        },
      },
    });

    if (!grua) {
      throw new NotFoundException('Grúa no encontrada');
    }

    return grua;
  }

  async obtenerOperadores() {
    const operadores = await this.prisma.gruas.findMany({
      where: {
        activo: true,
        operador: { not: null }
      },
      select: { operador: true },
      distinct: ['operador'],
      orderBy: { operador: 'asc' },
    });

    return operadores.map(o => o.operador).filter(Boolean);
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.gruas.count();
    const activas = await this.prisma.gruas.count({ where: { activo: true } });
    const inactivas = total - activas;

    // Top 10 grúas con más retiros
    const topRetiros = await this.prisma.gruas.findMany({
      where: { activo: true },
      take: 10,
      orderBy: {
        retiros: {
          _count: 'desc',
        },
      },
      select: {
        idGrua: true,
        codigo: true,
        nombre: true,
        placas: true,
        operador: true,
        _count: {
          select: {
            retiros: true,
          },
        },
      },
    });

    return {
      total,
      activas,
      inactivas,
      topGruasRetiros: topRetiros,
    };
  }

  async update(id: number, updateGruaDto: UpdateGruaDto, idUsuarioUltimaActualizacion: number) {
    // Verificar que la grúa existe
    const gruaExistente = await this.prisma.gruas.findUnique({
      where: { idGrua: id },
    });

    if (!gruaExistente) {
      throw new NotFoundException('Grúa no encontrada');
    }

    // Verificar código único
    if (updateGruaDto.codigo && updateGruaDto.codigo !== gruaExistente.codigo) {
      const existingGrua = await this.prisma.gruas.findUnique({
        where: { codigo: updateGruaDto.codigo },
      });

      if (existingGrua) {
        throw new ConflictException('Ya existe una grúa con este código');
      }
    }

    // Verificar placas únicas
    if (updateGruaDto.placas && updateGruaDto.placas !== gruaExistente.placas) {
      const existingPlacas = await this.prisma.gruas.findFirst({
        where: { placas: updateGruaDto.placas },
      });

      if (existingPlacas) {
        throw new ConflictException('Ya existe una grúa con estas placas');
      }
    }

    // Preparar datos para actualización
    const updateData: any = {
      ...(updateGruaDto.codigo && { codigo: updateGruaDto.codigo }),
      ...(updateGruaDto.nombre && { nombre: updateGruaDto.nombre }),
      ...(updateGruaDto.placas !== undefined && { placas: updateGruaDto.placas }),
      ...(updateGruaDto.operador !== undefined && { operador: updateGruaDto.operador }),
      ...(updateGruaDto.telefono !== undefined && { telefono: updateGruaDto.telefono }),
      ...(updateGruaDto.capacidadToneladas !== undefined && { capacidadToneladas: updateGruaDto.capacidadToneladas }),
      ...(updateGruaDto.tarifaServicio !== undefined && { tarifaServicio: updateGruaDto.tarifaServicio }),
      ...(updateGruaDto.activo !== undefined && { activo: updateGruaDto.activo }),
      idUsuarioUltimaActualizacion,
    };

    // Actualizar la grúa
    const grua = await this.prisma.gruas.update({
      where: { idGrua: id },
      data: updateData,
    });

    return grua;
  }

  async remove(id: number, idUsuarioUltimaActualizacion: number) {
    const grua = await this.prisma.gruas.findUnique({
      where: { idGrua: id },
      include: {
        _count: {
          select: {
            retiros: true,
          },
        },
      },
    });

    if (!grua) {
      throw new NotFoundException('Grúa no encontrada');
    }

    // Verificar si tiene retiros registrados
    if (grua._count.retiros > 0) {
      throw new ConflictException(
        `No se puede eliminar la grúa porque tiene ${grua._count.retiros} retiros registrados. Se realizará una desactivación en su lugar.`
      );
    }

    // Realizar soft delete
    const gruaEliminada = await this.prisma.gruas.update({
      where: { idGrua: id },
      data: {
        activo: false,
        idUsuarioUltimaActualizacion
      },
    });

    return {
      message: 'Grúa desactivada correctamente',
      grua: {
        idGrua: gruaEliminada.idGrua,
        codigo: gruaEliminada.codigo,
        nombre: gruaEliminada.nombre,
        placas: gruaEliminada.placas,
        activo: gruaEliminada.activo,
      },
    };
  }
}
