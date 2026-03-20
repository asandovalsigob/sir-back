import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { CreateLeyIngresosDto } from './dto/create-ley-ingresos.dto.js';
import { UpdateLeyIngresosDto } from './dto/update-ley-ingresos.dto.js';
import { FiltrarLeyIngresosDto } from './dto/filtrar-ley-ingresos.dto.js';

@Injectable()
export class LeyIngresosService {
  constructor(private prisma: PrismaService) {}

  async create(createLeyIngresosDto: CreateLeyIngresosDto) {
    // Validar que el año de vigencia no exista ya
    const existingLey = await this.prisma.ley_ingresos.findUnique({
      where: { anioVigencia: createLeyIngresosDto.anioVigencia },
    });

    if (existingLey) {
      throw new ConflictException(
        `Ya existe una Ley de Ingresos para el año ${createLeyIngresosDto.anioVigencia}`,
      );
    }

    // Validar que las fechas sean coherentes
    const fechaAprobacion = new Date(createLeyIngresosDto.fechaAprobacion);
    const fechaPublicacion = new Date(createLeyIngresosDto.fechaPublicacion);
    const fechaInicioVigencia = new Date(
      createLeyIngresosDto.fechaInicioVigencia,
    );
    const fechaFinVigencia = new Date(createLeyIngresosDto.fechaFinVigencia);

    if (fechaPublicacion < fechaAprobacion) {
      throw new BadRequestException(
        'La fecha de publicación no puede ser anterior a la fecha de aprobación',
      );
    }

    if (fechaInicioVigencia < fechaPublicacion) {
      throw new BadRequestException(
        'La fecha de inicio de vigencia no puede ser anterior a la fecha de publicación',
      );
    }

    if (fechaFinVigencia <= fechaInicioVigencia) {
      throw new BadRequestException(
        'La fecha de fin de vigencia debe ser posterior a la fecha de inicio',
      );
    }

    // Si se marca como vigente, desmarcar cualquier otra ley vigente
    if (createLeyIngresosDto.esVigente) {
      await this.prisma.ley_ingresos.updateMany({
        where: { esVigente: true },
        data: { esVigente: false },
      });
    }

    // Crear la ley de ingresos
    const leyIngresos = await this.prisma.ley_ingresos.create({
      data: {
        anioVigencia: createLeyIngresosDto.anioVigencia,
        numeroLey: createLeyIngresosDto.numeroLey,
        fechaAprobacion,
        fechaPublicacion,
        fechaInicioVigencia,
        fechaFinVigencia,
        numeroGacetaMunicipal: createLeyIngresosDto.numeroGacetaMunicipal,
        numeroSesionCabildo: createLeyIngresosDto.numeroSesionCabildo,
        numeroActaCabildo: createLeyIngresosDto.numeroActaCabildo,
        esVigente: createLeyIngresosDto.esVigente ?? false,
        idUsuarioCreacion: createLeyIngresosDto.idUsuarioCreacion,
      },
    });

    return leyIngresos;
  }

  async findAll(filtros?: FiltrarLeyIngresosDto) {
    const where: any = {};
    let page = 1;
    let pageSize = 20;

    if (filtros) {
      if (filtros.anioVigencia !== undefined) {
        where.anioVigencia = filtros.anioVigencia;
      }

      if (filtros.numeroLey !== undefined) {
        where.numeroLey = {
          contains: filtros.numeroLey,
          mode: 'insensitive',
        };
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

    const [leyes, total] = await Promise.all([
      this.prisma.ley_ingresos.findMany({
        where,
        orderBy: [{ anioVigencia: 'desc' }, { fechaRegistro: 'desc' }],
        skip,
        take,
        include: {
          articulos_ley_ingresos: {
            select: {
              idArticuloLey: true,
              numeroArticulo: true,
              fraccion: true,
              inciso: true,
              titulo: true,
              textoCompleto: true,
            },
          },
        },
      }),
      this.prisma.ley_ingresos.count({ where }),
    ]);

    return {
      data: leyes,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: number) {
    const leyIngresos = await this.prisma.ley_ingresos.findUnique({
      where: { idLeyIngresos: id },
      include: {
        articulos_ley_ingresos: {
          orderBy: [
            { numeroArticulo: 'asc' },
            { fraccion: 'asc' },
            { inciso: 'asc' },
          ],
        },
        conceptos_adeudo: {
          select: {
            idConcepto: true,
            nombre: true,
            descripcion: true,
            tipoCalculo: true,
          },
        },
      },
    });

    if (!leyIngresos) {
      throw new NotFoundException(
        `Ley de Ingresos con ID ${id} no encontrada`,
      );
    }

    return leyIngresos;
  }

  async findByAnio(anio: number) {
    const leyIngresos = await this.prisma.ley_ingresos.findUnique({
      where: { anioVigencia: anio },
      include: {
        articulos_ley_ingresos: {
          orderBy: [
            { numeroArticulo: 'asc' },
            { fraccion: 'asc' },
            { inciso: 'asc' },
          ],
        },
      },
    });

    if (!leyIngresos) {
      throw new NotFoundException(
        `No existe una Ley de Ingresos para el año ${anio}`,
      );
    }

    return leyIngresos;
  }

  async findVigente(filtros?: FiltrarLeyIngresosDto) {
    let page = 1;
    let pageSize = 20;

    if (filtros) {
      if (filtros.page && filtros.page > 0) {
        page = filtros.page;
      }

      if (filtros.pageSize && filtros.pageSize > 0) {
        pageSize = filtros.pageSize;
      }
    }

    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const where = { esVigente: true, activa: true };

    const [leyes, total] = await Promise.all([
      this.prisma.ley_ingresos.findMany({
        where,
        orderBy: [{ anioVigencia: 'desc' }, { fechaRegistro: 'desc' }],
        skip,
        take,
        include: {
          articulos_ley_ingresos: {
            select: {
              idArticuloLey: true,
              numeroArticulo: true,
              fraccion: true,
              inciso: true,
              titulo: true,
            },
            orderBy: [
              { numeroArticulo: 'asc' },
              { fraccion: 'asc' },
              { inciso: 'asc' },
            ],
          },
        },
      }),
      this.prisma.ley_ingresos.count({ where }),
    ]);

    return {
      data: leyes,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async update(id: number, updateLeyIngresosDto: UpdateLeyIngresosDto) {
    // Verificar que existe
    const existingLey = await this.prisma.ley_ingresos.findUnique({
      where: { idLeyIngresos: id },
    });

    if (!existingLey) {
      throw new NotFoundException(
        `Ley de Ingresos con ID ${id} no encontrada`,
      );
    }

    // Si se está actualizando el año de vigencia, verificar que no exista otra con ese año
    if (
      updateLeyIngresosDto.anioVigencia &&
      updateLeyIngresosDto.anioVigencia !== existingLey.anioVigencia
    ) {
      const conflictLey = await this.prisma.ley_ingresos.findUnique({
        where: { anioVigencia: updateLeyIngresosDto.anioVigencia },
      });

      if (conflictLey) {
        throw new ConflictException(
          `Ya existe una Ley de Ingresos para el año ${updateLeyIngresosDto.anioVigencia}`,
        );
      }
    }

    // Validar fechas si se están actualizando
    if (
      updateLeyIngresosDto.fechaAprobacion ||
      updateLeyIngresosDto.fechaPublicacion ||
      updateLeyIngresosDto.fechaInicioVigencia ||
      updateLeyIngresosDto.fechaFinVigencia
    ) {
      const fechaAprobacion = updateLeyIngresosDto.fechaAprobacion
        ? new Date(updateLeyIngresosDto.fechaAprobacion)
        : existingLey.fechaAprobacion;
      const fechaPublicacion = updateLeyIngresosDto.fechaPublicacion
        ? new Date(updateLeyIngresosDto.fechaPublicacion)
        : existingLey.fechaPublicacion;
      const fechaInicioVigencia = updateLeyIngresosDto.fechaInicioVigencia
        ? new Date(updateLeyIngresosDto.fechaInicioVigencia)
        : existingLey.fechaInicioVigencia;
      const fechaFinVigencia = updateLeyIngresosDto.fechaFinVigencia
        ? new Date(updateLeyIngresosDto.fechaFinVigencia)
        : existingLey.fechaFinVigencia;

      if (fechaPublicacion < fechaAprobacion) {
        throw new BadRequestException(
          'La fecha de publicación no puede ser anterior a la fecha de aprobación',
        );
      }

      if (fechaInicioVigencia < fechaPublicacion) {
        throw new BadRequestException(
          'La fecha de inicio de vigencia no puede ser anterior a la fecha de publicación',
        );
      }

      if (fechaFinVigencia <= fechaInicioVigencia) {
        throw new BadRequestException(
          'La fecha de fin de vigencia debe ser posterior a la fecha de inicio',
        );
      }
    }

    // Si se marca como vigente, desmarcar cualquier otra ley vigente
    if (updateLeyIngresosDto.esVigente && !existingLey.esVigente) {
      await this.prisma.ley_ingresos.updateMany({
        where: { esVigente: true },
        data: { esVigente: false },
      });
    }

    // Preparar datos para actualización
    const dataToUpdate: any = {
      fechaUltimaActualizacion: new Date(),
    };

    if (updateLeyIngresosDto.anioVigencia !== undefined) {
      dataToUpdate.anioVigencia = updateLeyIngresosDto.anioVigencia;
    }

    if (updateLeyIngresosDto.numeroLey !== undefined) {
      dataToUpdate.numeroLey = updateLeyIngresosDto.numeroLey;
    }

    if (updateLeyIngresosDto.fechaAprobacion !== undefined) {
      dataToUpdate.fechaAprobacion = new Date(
        updateLeyIngresosDto.fechaAprobacion,
      );
    }

    if (updateLeyIngresosDto.fechaPublicacion !== undefined) {
      dataToUpdate.fechaPublicacion = new Date(
        updateLeyIngresosDto.fechaPublicacion,
      );
    }

    if (updateLeyIngresosDto.fechaInicioVigencia !== undefined) {
      dataToUpdate.fechaInicioVigencia = new Date(
        updateLeyIngresosDto.fechaInicioVigencia,
      );
    }

    if (updateLeyIngresosDto.fechaFinVigencia !== undefined) {
      dataToUpdate.fechaFinVigencia = new Date(
        updateLeyIngresosDto.fechaFinVigencia,
      );
    }

    if (updateLeyIngresosDto.numeroGacetaMunicipal !== undefined) {
      dataToUpdate.numeroGacetaMunicipal =
        updateLeyIngresosDto.numeroGacetaMunicipal;
    }

    if (updateLeyIngresosDto.numeroSesionCabildo !== undefined) {
      dataToUpdate.numeroSesionCabildo =
        updateLeyIngresosDto.numeroSesionCabildo;
    }

    if (updateLeyIngresosDto.numeroActaCabildo !== undefined) {
      dataToUpdate.numeroActaCabildo = updateLeyIngresosDto.numeroActaCabildo;
    }

    if (updateLeyIngresosDto.esVigente !== undefined) {
      dataToUpdate.esVigente = updateLeyIngresosDto.esVigente;
    }

    if (updateLeyIngresosDto.idUsuarioUltimaActualizacion !== undefined) {
      dataToUpdate.idUsuarioUltimaActualizacion =
        updateLeyIngresosDto.idUsuarioUltimaActualizacion;
    }

    // Actualizar
    const leyActualizada = await this.prisma.ley_ingresos.update({
      where: { idLeyIngresos: id },
      data: dataToUpdate,
      include: {
        articulos_ley_ingresos: {
          orderBy: [
            { numeroArticulo: 'asc' },
            { fraccion: 'asc' },
            { inciso: 'asc' },
          ],
        },
      },
    });

    return leyActualizada;
  }

  async remove(id: number) {
    // Verificar que existe
    const existingLey = await this.prisma.ley_ingresos.findUnique({
      where: { idLeyIngresos: id },
    });

    if (!existingLey) {
      throw new NotFoundException(
        `Ley de Ingresos con ID ${id} no encontrada`,
      );
    }

    // Siempre hacer soft delete
    return await this.prisma.ley_ingresos.update({
      where: { idLeyIngresos: id },
      data: {
        activa: false,
        esVigente: false,
        fechaUltimaActualizacion: new Date(),
      },
    });
  }

  async findActivas(filtros?: FiltrarLeyIngresosDto) {
    let page = 1;
    let pageSize = 20;

    if (filtros) {
      if (filtros.page && filtros.page > 0) {
        page = filtros.page;
      }

      if (filtros.pageSize && filtros.pageSize > 0) {
        pageSize = filtros.pageSize;
      }
    }

    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const where = { activa: true };

    const [leyes, total] = await Promise.all([
      this.prisma.ley_ingresos.findMany({
        where,
        orderBy: [{ anioVigencia: 'desc' }, { fechaRegistro: 'desc' }],
        skip,
        take,
        include: {
          articulos_ley_ingresos: {
            select: {
              idArticuloLey: true,
              numeroArticulo: true,
              fraccion: true,
              inciso: true,
              titulo: true,
            },
          },
        },
      }),
      this.prisma.ley_ingresos.count({ where }),
    ]);

    return {
      data: leyes,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }
}
