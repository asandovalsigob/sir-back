import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreatePatrullaDto } from './dto/create-patrulla.dto';
import { UpdatePatrullaDto } from './dto/update-patrulla.dto';
import { FiltrarPatrullasDto } from './dto/filtrar-patrullas.dto';

@Injectable()
export class PatrullasService {
  constructor(private prisma: PrismaService) {}

  async create(createPatrullaDto: CreatePatrullaDto, idUsuarioCreacion: number) {
    // Verificar que el número de patrulla no exista
    const existingPatrulla = await this.prisma.patrullas.findUnique({
      where: { numeroPatrulla: createPatrullaDto.numeroPatrulla },
    });

    if (existingPatrulla) {
      throw new ConflictException('Ya existe una patrulla con este número de patrulla');
    }

    // Verificar que las placas no existan (si se proporcionan)
    if (createPatrullaDto.placas) {
      const existingPlacas = await this.prisma.patrullas.findFirst({
        where: { placas: createPatrullaDto.placas },
      });

      if (existingPlacas) {
        throw new ConflictException('Ya existe una patrulla con estas placas');
      }
    }

    // Crear la patrulla con los campos del nuevo schema
    const patrulla = await this.prisma.patrullas.create({
      data: {
        numeroPatrulla: createPatrullaDto.numeroPatrulla,
        placas: createPatrullaDto.placas,
        modelo: createPatrullaDto.modelo,
        activo: createPatrullaDto.activo ?? true,
        idUsuarioCreacion,
      },
    });

    return patrulla;
  }

  async findAll(filtros?: FiltrarPatrullasDto) {
    const where: any = {};
    let page = 1;
    let pageSize = 20;

    if (filtros) {
      if (filtros.numeroPatrulla) {
        where.numeroPatrulla = { contains: filtros.numeroPatrulla, mode: 'insensitive' };
      }
      if (filtros.placas) {
        where.placas = { contains: filtros.placas, mode: 'insensitive' };
      }
      if (filtros.modelo) {
        where.modelo = { contains: filtros.modelo, mode: 'insensitive' };
      }
      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }
      if (filtros.page && filtros.page > 0) {
        page = filtros.page;
      }
      if (filtros.pageSize && filtros.pageSize > 0) {
        pageSize = filtros.pageSize;
      }
    }

    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const [patrullas, total] = await Promise.all([
      this.prisma.patrullas.findMany({
        where,
        orderBy: [
          { numeroPatrulla: 'asc' }
        ],
        include: {
          _count: {
            select: {
              infracciones: true,
            },
          },
        },
        skip,
        take,
      }),
      this.prisma.patrullas.count({ where })
    ]);

    return {
      data: patrullas,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    };
  }

  async findOne(id: number) {
    const patrulla = await this.prisma.patrullas.findUnique({
      where: { idPatrulla: id },
      include: {
        infracciones: {
          take: 10,
          orderBy: { fechaHora: 'desc' },
          select: {
            idInfraccion: true,
            folio: true,
            fechaHora: true,
            tipos_infraccion: {
              select: {
                codigo: true,
                nombre: true,
              },
            },
            oficiales: {
              select: {
                numeroOficial: true,
                nombre: true,
                apellidoPaterno: true,
              },
            },
          },
        },
        _count: {
          select: {
            infracciones: true,
          },
        },
      },
    });

    if (!patrulla) {
      throw new NotFoundException('Patrulla no encontrada');
    }

    return patrulla;
  }

  async findAllActivas() {
    const patrullas = await this.prisma.patrullas.findMany({
      where: { activo: true },
      orderBy: [
        { numeroPatrulla: 'asc' }
      ],
      include: {
        _count: {
          select: {
            infracciones: true,
          },
        },
      },
    });

    return patrullas;
  }

  async obtenerModelos() {
    const modelos = await this.prisma.patrullas.findMany({
      where: {
        activo: true,
        modelo: { not: null }
      },
      select: { modelo: true },
      distinct: ['modelo'],
      orderBy: { modelo: 'asc' },
    });

    return modelos.map(m => m.modelo).filter(Boolean);
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.patrullas.count();
    const activas = await this.prisma.patrullas.count({ where: { activo: true } });
    const inactivas = total - activas;

    // Top 10 patrullas con más infracciones
    const topInfracciones = await this.prisma.patrullas.findMany({
      where: { activo: true },
      take: 10,
      orderBy: {
        infracciones: {
          _count: 'desc',
        },
      },
      select: {
        idPatrulla: true,
        numeroPatrulla: true,
        placas: true,
        modelo: true,
        _count: {
          select: {
            infracciones: true,
          },
        },
      },
    });

    return {
      total,
      activas,
      inactivas,
      topPatrullasInfracciones: topInfracciones,
    };
  }

  async update(id: number, updatePatrullaDto: UpdatePatrullaDto, idUsuarioUltimaActualizacion: number) {
    // Verificar que la patrulla existe
    const patrullaExistente = await this.prisma.patrullas.findUnique({
      where: { idPatrulla: id },
    });

    if (!patrullaExistente) {
      throw new NotFoundException('Patrulla no encontrada');
    }

    // Verificar número de patrulla único
    if (updatePatrullaDto.numeroPatrulla && updatePatrullaDto.numeroPatrulla !== patrullaExistente.numeroPatrulla) {
      const existingPatrulla = await this.prisma.patrullas.findUnique({
        where: { numeroPatrulla: updatePatrullaDto.numeroPatrulla },
      });

      if (existingPatrulla) {
        throw new ConflictException('Ya existe una patrulla con este número de patrulla');
      }
    }

    // Verificar placas únicas
    if (updatePatrullaDto.placas && updatePatrullaDto.placas !== patrullaExistente.placas) {
      const existingPlacas = await this.prisma.patrullas.findFirst({
        where: { placas: updatePatrullaDto.placas },
      });

      if (existingPlacas) {
        throw new ConflictException('Ya existe una patrulla con estas placas');
      }
    }

    // Preparar datos para actualización
    const updateData: any = {
      ...(updatePatrullaDto.numeroPatrulla && { numeroPatrulla: updatePatrullaDto.numeroPatrulla }),
      ...(updatePatrullaDto.placas !== undefined && { placas: updatePatrullaDto.placas }),
      ...(updatePatrullaDto.modelo !== undefined && { modelo: updatePatrullaDto.modelo }),
      ...(updatePatrullaDto.activo !== undefined && { activo: updatePatrullaDto.activo }),
      idUsuarioUltimaActualizacion,
    };

    // Actualizar la patrulla
    const patrulla = await this.prisma.patrullas.update({
      where: { idPatrulla: id },
      data: updateData,
    });

    return patrulla;
  }

  async remove(id: number, idUsuarioUltimaActualizacion: number) {
    const patrulla = await this.prisma.patrullas.findUnique({
      where: { idPatrulla: id },
      include: {
        _count: {
          select: {
            infracciones: true,
          },
        },
      },
    });

    if (!patrulla) {
      throw new NotFoundException('Patrulla no encontrada');
    }

    // Verificar si tiene infracciones registradas
    if (patrulla._count.infracciones > 0) {
      throw new ConflictException(
        `No se puede eliminar la patrulla porque tiene ${patrulla._count.infracciones} infracciones registradas. Se realizará una desactivación en su lugar.`
      );
    }

    // Realizar soft delete
    const patrullaEliminada = await this.prisma.patrullas.update({
      where: { idPatrulla: id },
      data: { 
        activo: false,
        idUsuarioUltimaActualizacion
      },
    });

    return {
      message: 'Patrulla desactivada correctamente',
      patrulla: {
        idPatrulla: patrullaEliminada.idPatrulla,
        numeroPatrulla: patrullaEliminada.numeroPatrulla,
        placas: patrullaEliminada.placas,
        activo: patrullaEliminada.activo,
      },
    };
  }
}
