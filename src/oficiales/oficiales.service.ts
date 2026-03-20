import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateOficialDto } from './dto/create-oficial.dto';
import { UpdateOficialDto } from './dto/update-oficial.dto';
import { FiltrarOficialesDto } from './dto/filtrar-oficiales.dto';

@Injectable()
export class OficialesService {
  constructor(private prisma: PrismaService) { }

  async create(createOficialDto: CreateOficialDto, idUsuarioCreacion: number) {

    if (!idUsuarioCreacion) {
      throw new BadRequestException('ID de usuario de creación es requerido');
    }

    // Verificar que el número de oficial no exista
    const existingOficial = await this.prisma.oficiales.findUnique({
      where: { numeroOficial: createOficialDto.numeroOficial },
    });

    if (existingOficial) {
      throw new ConflictException('Ya existe un oficial con este número de oficial');
    }

    // Crear el oficial con los campos del nuevo schema
    const oficial = await this.prisma.oficiales.create({
      data: {
        numeroOficial: createOficialDto.numeroOficial,
        nombre: createOficialDto.nombre,
        apellidoPaterno: createOficialDto.apellidoPaterno,
        apellidoMaterno: createOficialDto.apellidoMaterno,
        activo: createOficialDto.activo ?? true,
        idUsuarioCreacion,
        ...(createOficialDto.idUsuario && {
          usuarios: {
            connect: { id_usuario: createOficialDto.idUsuario },
          },
        }),
      },
    });

    return oficial;
  }

  async findAll(filtros?: FiltrarOficialesDto) {
    const where: any = {};
    const conditions: any[] = [];

    let page = 1;
    let pageSize = 20;

    if (filtros) {
      // Filtro por número de oficial
      if (filtros.numeroOficial) {
        where.numeroOficial = { contains: filtros.numeroOficial, mode: 'insensitive' };
      }

      // Filtro de nombre (búsqueda inteligente)
      if (filtros.nombre) {
        const palabras = filtros.nombre.trim().split(/\s+/);
        if (palabras.length === 1) {
          conditions.push({
            OR: [
              { nombre: { contains: palabras[0], mode: 'insensitive' } },
              { apellidoPaterno: { contains: palabras[0], mode: 'insensitive' } },
              { apellidoMaterno: { contains: palabras[0], mode: 'insensitive' } },
            ]
          });
        } else {
          palabras.forEach(palabra => {
            conditions.push({
              OR: [
                { nombre: { contains: palabra, mode: 'insensitive' } },
                { apellidoPaterno: { contains: palabra, mode: 'insensitive' } },
                { apellidoMaterno: { contains: palabra, mode: 'insensitive' } },
              ]
            });
          });
        }
      }

      // Paginación
      if (filtros.page && filtros.page > 0) {
        page = filtros.page;
      }
      if (filtros.pageSize && filtros.pageSize > 0) {
        pageSize = filtros.pageSize;
      }

      if (conditions.length > 0) {
        where.AND = conditions;
      }
    }

    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const [oficiales, total] = await Promise.all([
      this.prisma.oficiales.findMany({
        where,
        orderBy: [
          { apellidoPaterno: 'asc' },
          { apellidoMaterno: 'asc' },
          { nombre: 'asc' }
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
      this.prisma.oficiales.count({ where })
    ]);

    return {
      data: oficiales,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    };
  }

  async findOne(id: number) {
    const oficial = await this.prisma.oficiales.findUnique({
      where: { idOficial: id },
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
          },
        },
        retiros_oficial_retiro: {
          take: 10,
          orderBy: { fechaRetiro: 'desc' },
          select: {
            idRetiro: true,
            folioRetiro: true,
            fechaRetiro: true,
            estadoRetiro: true,
          },
        },
        _count: {
          select: {
            infracciones: true,
            retiros_oficial_retiro: true,
          },
        },
      },
    });

    if (!oficial) {
      throw new NotFoundException('Oficial no encontrado');
    }

    return oficial;
  }

  async findByNumeroOficial(numeroOficial: string) {
    const oficial = await this.prisma.oficiales.findUnique({
      where: { numeroOficial },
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
          },
        },
        retiros_oficial_retiro: {
          take: 10,
          orderBy: { fechaRetiro: 'desc' },
          select: {
            idRetiro: true,
            folioRetiro: true,
            fechaRetiro: true,
            estadoRetiro: true,
          },
        },
        _count: {
          select: {
            infracciones: true,
            retiros_oficial_retiro: true,
          },
        },
      },
    });

    if (!oficial) {
      throw new NotFoundException(`Oficial con número ${numeroOficial} no encontrado`);
    }

    return oficial;
  }

  async findAllActivos() {
    const oficiales = await this.prisma.oficiales.findMany({
      where: { activo: true },
      orderBy: [
        { apellidoPaterno: 'asc' },
        { apellidoMaterno: 'asc' },
        { nombre: 'asc' }
      ],
      include: {
        _count: {
          select: {
            infracciones: true,
          },
        },
      },
    });

    return oficiales;
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.oficiales.count();
    const activos = await this.prisma.oficiales.count({ where: { activo: true } });
    const inactivos = total - activos;

    // Top 10 oficiales con más infracciones
    const topInfracciones = await this.prisma.oficiales.findMany({
      where: { activo: true },
      take: 10,
      orderBy: {
        infracciones: {
          _count: 'desc',
        },
      },
      select: {
        idOficial: true,
        numeroOficial: true,
        nombre: true,
        apellidoPaterno: true,
        apellidoMaterno: true,
        _count: {
          select: {
            infracciones: true,
          },
        },
      },
    });

    return {
      total,
      activos,
      inactivos,
      topOficialesInfracciones: topInfracciones,
    };
  }

  async update(id: number, updateOficialDto: UpdateOficialDto, idUsuarioUltimaActualizacion: number) {
    // Verificar que el oficial existe
    const oficialExistente = await this.prisma.oficiales.findUnique({
      where: { idOficial: id },
    });

    if (!oficialExistente) {
      throw new NotFoundException('Oficial no encontrado');
    }

    // Verificar número de oficial único
    if (updateOficialDto.numeroOficial && updateOficialDto.numeroOficial !== oficialExistente.numeroOficial) {
      const existingOficial = await this.prisma.oficiales.findUnique({
        where: { numeroOficial: updateOficialDto.numeroOficial },
      });

      if (existingOficial) {
        throw new ConflictException('Ya existe un oficial con este número de oficial');
      }
    }

    // Preparar datos para actualización
    const updateData: any = {
      ...(updateOficialDto.numeroOficial && { numeroOficial: updateOficialDto.numeroOficial }),
      ...(updateOficialDto.nombre && { nombre: updateOficialDto.nombre }),
      ...(updateOficialDto.apellidoPaterno && { apellidoPaterno: updateOficialDto.apellidoPaterno }),
      ...(updateOficialDto.apellidoMaterno !== undefined && { apellidoMaterno: updateOficialDto.apellidoMaterno }),
      ...(updateOficialDto.activo !== undefined && { activo: updateOficialDto.activo }),
      idUsuarioUltimaActualizacion,
    };

    // Actualizar el oficial
    const oficial = await this.prisma.oficiales.update({
      where: { idOficial: id },
      data: updateData,
    });

    return oficial;
  }

  async remove(id: number, idUsuarioUltimaActualizacion: number) {
    const oficial = await this.prisma.oficiales.findUnique({
      where: { idOficial: id },
      include: {
        _count: {
          select: {
            infracciones: true,
            retiros_oficial_retiro: true,
          },
        },
      },
    });

    if (!oficial) {
      throw new NotFoundException('Oficial no encontrado');
    }

    // Verificar si tiene infracciones o retiros activos
    if (oficial._count.infracciones > 0 || oficial._count.retiros_oficial_retiro > 0) {
      throw new ConflictException(
        `No se puede eliminar el oficial porque tiene ${oficial._count.infracciones} infracciones y ${oficial._count.retiros_oficial_retiro} retiros registrados. Se realizará una desactivación en su lugar.`
      );
    }

    // Realizar soft delete
    const oficialEliminado = await this.prisma.oficiales.update({
      where: { idOficial: id },
      data: {
        activo: false,
        idUsuarioUltimaActualizacion
      },
    });

    return {
      message: 'Oficial desactivado correctamente',
      oficial: {
        idOficial: oficialEliminado.idOficial,
        numeroOficial: oficialEliminado.numeroOficial,
        nombre: oficialEliminado.nombre,
        apellidoPaterno: oficialEliminado.apellidoPaterno,
        activo: oficialEliminado.activo,
      },
    };
  }
}
