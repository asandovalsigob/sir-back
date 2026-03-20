import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { CreateEstadosAdeudoDto } from './dto/create-estados-adeudo.dto.js';
import { UpdateEstadosAdeudoDto } from './dto/update-estados-adeudo.dto.js';
import { FiltrarEstadosAdeudoDto } from './dto/filtrar-estados-adeudo.dto.js';

@Injectable()
export class EstadosAdeudoService {
  constructor(private prisma: PrismaService) {}

  async create(createDto: CreateEstadosAdeudoDto) {
    // Validar que el código no exista ya
    const existingEstado = await this.prisma.estados_adeudo.findFirst({
      where: { codigo: createDto.codigo },
    });

    if (existingEstado) {
      throw new ConflictException(
        `Ya existe un estado de adeudo con el código ${createDto.codigo}`,
      );
    }

    // Validar que el usuario creador exista
    const usuario = await this.prisma.usuarios.findUnique({
      where: { id_usuario: createDto.idUsuarioCreacion },
    });

    if (!usuario) {
      throw new NotFoundException(
        `Usuario con ID ${createDto.idUsuarioCreacion} no encontrado`,
      );
    }

    // Crear el estado de adeudo
    const estado = await this.prisma.estados_adeudo.create({
      data: {
        codigo: createDto.codigo,
        nombre: createDto.nombre,
        descripcion: createDto.descripcion,
        esEstadoFinal: createDto.esEstadoFinal ?? false,
        activo: createDto.activo ?? true,
        idUsuarioCreacion: createDto.idUsuarioCreacion,
      },
    });

    return estado;
  }

  async findAll(filtros?: FiltrarEstadosAdeudoDto) {
    const where: any = {};
    let page = 1;
    let pageSize = 20;

    if (filtros) {
      if (filtros.codigo !== undefined) {
        where.codigo = {
          contains: filtros.codigo,
          mode: 'insensitive',
        };
      }

      if (filtros.nombre !== undefined) {
        where.nombre = {
          contains: filtros.nombre,
          mode: 'insensitive',
        };
      }

      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }

      if (filtros.esEstadoFinal !== undefined) {
        where.esEstadoFinal = filtros.esEstadoFinal;
      }

      if (filtros.page && filtros.page > 0) {
        page = filtros.page;
      }

      if (filtros.pageSize && filtros.pageSize > 0) {
        pageSize = Math.min(filtros.pageSize, 100); // Límite máximo de 100
      }
    }

    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const [estados, total] = await Promise.all([
      this.prisma.estados_adeudo.findMany({
        where,
        orderBy: [{ codigo: 'asc' }],
        skip,
        take,
      }),
      this.prisma.estados_adeudo.count({ where }),
    ]);

    return {
      data: estados,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: number) {
    const estado = await this.prisma.estados_adeudo.findUnique({
      where: { idEstado: id },
    });

    if (!estado) {
      throw new NotFoundException(
        `Estado de adeudo con ID ${id} no encontrado`,
      );
    }

    return estado;
  }

  async findByCodigo(codigo: string) {
    const estado = await this.prisma.estados_adeudo.findFirst({
      where: { codigo },
    });

    if (!estado) {
      throw new NotFoundException(
        `Estado de adeudo con código ${codigo} no encontrado`,
      );
    }

    return estado;
  }

  async findActivos(filtros?: FiltrarEstadosAdeudoDto) {
    let page = 1;
    let pageSize = 20;

    if (filtros) {
      if (filtros.page && filtros.page > 0) {
        page = filtros.page;
      }

      if (filtros.pageSize && filtros.pageSize > 0) {
        pageSize = Math.min(filtros.pageSize, 100);
      }
    }

    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const where = { activo: true };

    const [estados, total] = await Promise.all([
      this.prisma.estados_adeudo.findMany({
        where,
        orderBy: [{ codigo: 'asc' }],
        skip,
        take,
      }),
      this.prisma.estados_adeudo.count({ where }),
    ]);

    return {
      data: estados,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findEstadosFinales(filtros?: FiltrarEstadosAdeudoDto) {
    let page = 1;
    let pageSize = 20;

    if (filtros) {
      if (filtros.page && filtros.page > 0) {
        page = filtros.page;
      }

      if (filtros.pageSize && filtros.pageSize > 0) {
        pageSize = Math.min(filtros.pageSize, 100);
      }
    }

    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const where = { esEstadoFinal: true, activo: true };

    const [estados, total] = await Promise.all([
      this.prisma.estados_adeudo.findMany({
        where,
        orderBy: [{ codigo: 'asc' }],
        skip,
        take,
      }),
      this.prisma.estados_adeudo.count({ where }),
    ]);

    return {
      data: estados,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async update(id: number, updateDto: UpdateEstadosAdeudoDto) {
    // Verificar que existe
    const existingEstado = await this.prisma.estados_adeudo.findUnique({
      where: { idEstado: id },
    });

    if (!existingEstado) {
      throw new NotFoundException(
        `Estado de adeudo con ID ${id} no encontrado`,
      );
    }

    // Si se está actualizando el código, verificar que no exista otro con ese código
    if (updateDto.codigo && updateDto.codigo !== existingEstado.codigo) {
      const conflictEstado = await this.prisma.estados_adeudo.findFirst({
        where: { codigo: updateDto.codigo },
      });

      if (conflictEstado) {
        throw new ConflictException(
          `Ya existe un estado de adeudo con el código ${updateDto.codigo}`,
        );
      }
    }

    // Validar que el usuario de actualización exista si se proporciona
    if (updateDto.idUsuarioUltimaActualizacion) {
      const usuario = await this.prisma.usuarios.findUnique({
        where: { id_usuario: updateDto.idUsuarioUltimaActualizacion },
      });

      if (!usuario) {
        throw new NotFoundException(
          `Usuario con ID ${updateDto.idUsuarioUltimaActualizacion} no encontrado`,
        );
      }
    }

    // Preparar datos para actualización
    const dataToUpdate: any = {
      fechaUltimaActualizacion: new Date(),
    };

    if (updateDto.codigo !== undefined) {
      dataToUpdate.codigo = updateDto.codigo;
    }

    if (updateDto.nombre !== undefined) {
      dataToUpdate.nombre = updateDto.nombre;
    }

    if (updateDto.descripcion !== undefined) {
      dataToUpdate.descripcion = updateDto.descripcion;
    }

    if (updateDto.esEstadoFinal !== undefined) {
      dataToUpdate.esEstadoFinal = updateDto.esEstadoFinal;
    }

    if (updateDto.activo !== undefined) {
      dataToUpdate.activo = updateDto.activo;
    }

    if (updateDto.idUsuarioUltimaActualizacion !== undefined) {
      dataToUpdate.idUsuarioUltimaActualizacion =
        updateDto.idUsuarioUltimaActualizacion;
    }

    // Actualizar
    const estadoActualizado = await this.prisma.estados_adeudo.update({
      where: { idEstado: id },
      data: dataToUpdate,
    });

    return estadoActualizado;
  }

  async remove(id: number) {
    // Verificar que existe
    const existingEstado = await this.prisma.estados_adeudo.findUnique({
      where: { idEstado: id },
    });

    if (!existingEstado) {
      throw new NotFoundException(
        `Estado de adeudo con ID ${id} no encontrado`,
      );
    }

    // Verificar si hay adeudos usando este estado
    const adeudosCount = await this.prisma.adeudos.count({
      where: { idEstado: id },
    });

    if (adeudosCount > 0) {
      throw new BadRequestException(
        `No se puede eliminar el estado porque tiene ${adeudosCount} adeudo(s) asociado(s). Considere desactivarlo en su lugar.`,
      );
    }

    // Soft delete
    return await this.prisma.estados_adeudo.update({
      where: { idEstado: id },
      data: {
        activo: false,
        fechaUltimaActualizacion: new Date(),
      },
    });
  }
}
