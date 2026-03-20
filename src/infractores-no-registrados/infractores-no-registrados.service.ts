import { Injectable, NotFoundException, ConflictException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateInfractorNoRegistradoDto } from './dto/create-infractor-no-registrado.dto';
import { UpdateInfractorNoRegistradoDto } from './dto/update-infractor-no-registrado.dto';
import { Prisma } from '@prisma/client';
import { FiltrarInfractoresNoRegistradosDto } from './dto/filtrar-infractores-no-registrados.dto';

@Injectable()
export class InfractoresNoRegistradosService {
  constructor(private prisma: PrismaService) {}

  async create(createInfractorNoRegistradoDto: CreateInfractorNoRegistradoDto) {
    try {
      // Validar que no exista un infractor con la misma identificación
      if (createInfractorNoRegistradoDto.tipoIdentificacion && createInfractorNoRegistradoDto.numeroIdentificacion) {
        const infractorExistente = await this.prisma.infractores_no_registrados.findFirst({
          where: {
            tipoIdentificacion: createInfractorNoRegistradoDto.tipoIdentificacion,
            numeroIdentificacion: createInfractorNoRegistradoDto.numeroIdentificacion,
          },
        });

        if (infractorExistente) {
          throw new ConflictException(`Ya existe un infractor con ${createInfractorNoRegistradoDto.tipoIdentificacion}: ${createInfractorNoRegistradoDto.numeroIdentificacion}`);
        }
      }

      const infractorData: Prisma.infractores_no_registradosCreateInput = {
        nombreCompleto: createInfractorNoRegistradoDto.nombreCompleto,
        telefono: createInfractorNoRegistradoDto.telefono,
        correo: createInfractorNoRegistradoDto.correo,
        tipoIdentificacion: createInfractorNoRegistradoDto.tipoIdentificacion,
        numeroIdentificacion: createInfractorNoRegistradoDto.numeroIdentificacion,
        fechaRegistro: new Date(),
        idUsuarioCreacion: createInfractorNoRegistradoDto.idUsuarioCreacion,
        ...(createInfractorNoRegistradoDto.idClasificacionLicencia && {
          clasificacion_licencia: {
            connect: { idClasificacionLicencia: createInfractorNoRegistradoDto.idClasificacionLicencia },
          },
        }),
        ...(createInfractorNoRegistradoDto.fechaExpiracionLicencia && {
          fechaExpiracionLicencia: new Date(createInfractorNoRegistradoDto.fechaExpiracionLicencia),
        }),
      };

      const infractor = await this.prisma.infractores_no_registrados.create({
        data: infractorData,
      });

      return {
        success: true,
        message: 'Infractor no registrado creado exitosamente',
        data: infractor,
      };
    } catch (error) {
      console.error('Error al crear infractor no registrado:', error);
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al crear el infractor');
    }
  }

  async findAll(filtros?: FiltrarInfractoresNoRegistradosDto) {
    try {
      const where: any = {};
      let page = 1;
      let pageSize = 10;

      if (filtros) {
        if (filtros.nombre) {
          where.nombreCompleto = { contains: filtros.nombre, mode: 'insensitive' };
        }
        if (filtros.curp) {
          where.curp = { contains: filtros.curp, mode: 'insensitive' };
        }
        if (filtros.rfc) {
          where.rfc = { contains: filtros.rfc, mode: 'insensitive' };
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

      const [infractores, total] = await Promise.all([
        this.prisma.infractores_no_registrados.findMany({
          where,
          skip,
          take,
          orderBy: { fechaRegistro: 'desc' },
          include: {
            infracciones: {
              select: {
                idInfraccion: true,
                folio: true,
                fechaHora: true,
                montoInfraccion: true,
              },
              orderBy: { fechaHora: 'desc' },
              take: 5,
            },
          },
        }),
        this.prisma.infractores_no_registrados.count({ where }),
      ]);

      const totalPages = Math.ceil(total / pageSize);

      return {
        success: true,
        message: 'Infractores obtenidos exitosamente',
        data: {
          infractores,
          pagination: {
            total,
            totalPages,
            currentPage: page,
            pageSize,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
          },
        },
      };
    } catch (error) {
      console.error('Error al obtener infractores:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener los infractores');
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del infractor debe ser un número válido mayor a 0');
      }

      const infractor = await this.prisma.infractores_no_registrados.findUnique({
        where: { idInfractorNoRegistrado: id },
        include: {
          infracciones: {
            include: {
              tipos_infraccion: {
                select: {
                  codigo: true,
                  nombre: true,
                  descripcion: true,
                },
              },
              direcciones_infracciones: {
                select: {
                  calle: true,
                  colonia: true,
                  municipio: true,
                },
              },
            },
            orderBy: { fechaHora: 'desc' },
          },
        },
      });

      if (!infractor) {
        throw new NotFoundException(`No se encontró el infractor con ID: ${id}`);
      }

      return {
        success: true,
        message: 'Infractor obtenido exitosamente',
        data: infractor,
      };
    } catch (error) {
      console.error('Error al obtener infractor:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al obtener el infractor');
    }
  }

  async update(id: number, updateInfractorNoRegistradoDto: UpdateInfractorNoRegistradoDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del infractor debe ser un número válido mayor a 0');
      }

      // Verificar que el infractor existe
      const infractorExistente = await this.prisma.infractores_no_registrados.findUnique({
        where: { idInfractorNoRegistrado: id },
      });

      if (!infractorExistente) {
        throw new NotFoundException(`No se encontró el infractor con ID: ${id}`);
      }

      // Si se actualiza la identificación, validar que no exista otra con los mismos datos
      if (updateInfractorNoRegistradoDto.tipoIdentificacion && updateInfractorNoRegistradoDto.numeroIdentificacion) {
        const infractorDuplicado = await this.prisma.infractores_no_registrados.findFirst({
          where: {
            tipoIdentificacion: updateInfractorNoRegistradoDto.tipoIdentificacion,
            numeroIdentificacion: updateInfractorNoRegistradoDto.numeroIdentificacion,
            NOT: { idInfractorNoRegistrado: id }, // Excluir el registro actual
          },
        });

        if (infractorDuplicado) {
          throw new ConflictException(`Ya existe otro infractor con ${updateInfractorNoRegistradoDto.tipoIdentificacion}: ${updateInfractorNoRegistradoDto.numeroIdentificacion}`);
        }
      }

      // Preparar datos para actualización
      const updateData: Prisma.infractores_no_registradosUpdateInput = {
        ...updateInfractorNoRegistradoDto,
        fechaUltimaActualizacion: new Date(),
      };

      // Remover campos undefined para evitar sobrescribir con valores nulos
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      const infractorActualizado = await this.prisma.infractores_no_registrados.update({
        where: { idInfractorNoRegistrado: id },
        data: updateData,
      });

      return {
        success: true,
        message: 'Infractor actualizado exitosamente',
        data: infractorActualizado,
      };
    } catch (error) {
      console.error('Error al actualizar infractor:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException || error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al actualizar el infractor');
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del infractor debe ser un número válido mayor a 0');
      }

      // Verificar que el infractor existe
      const infractorExistente = await this.prisma.infractores_no_registrados.findUnique({
        where: { idInfractorNoRegistrado: id },
        include: {
          infracciones: {
            select: { idInfraccion: true },
            take: 1,
          },
        },
      });

      if (!infractorExistente) {
        throw new NotFoundException(`No se encontró el infractor con ID: ${id}`);
      }

      // Verificar si tiene infracciones asociadas
      if (infractorExistente.infracciones && infractorExistente.infracciones.length > 0) {
        throw new BadRequestException(
          'No se puede eliminar el infractor porque tiene infracciones asociadas'
        );
      }

      await this.prisma.infractores_no_registrados.delete({
        where: { idInfractorNoRegistrado: id },
      });

      return {
        success: true,
        message: 'Infractor eliminado exitosamente',
        data: { idInfractorNoRegistrado: id },
      };
    } catch (error) {
      console.error('Error al eliminar infractor:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al eliminar el infractor');
    }
  }

  async findByNombre(nombre: string) {
    try {
      if (!nombre || nombre.trim().length === 0) {
        throw new BadRequestException('El nombre es requerido');
      }

      const infractores = await this.prisma.infractores_no_registrados.findMany({
        where: {
          nombreCompleto: {
            contains: nombre.trim(),
            mode: 'insensitive',
          },
        },
        orderBy: { nombreCompleto: 'asc' },
        include: {
          infracciones: {
            select: {
              idInfraccion: true,
              folio: true,
              fechaHora: true,
              montoInfraccion: true,
            },
            orderBy: { fechaHora: 'desc' },
            take: 3,
          },
        },
        take: 50, // Limitar resultados
      });

      return {
        success: true,
        message: `Infractores encontrados con nombre: ${nombre}`,
        data: {
          nombre: nombre.trim(),
          infractores,
          total: infractores.length,
        },
      };
    } catch (error) {
      console.error('Error en búsqueda por nombre:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor en búsqueda por nombre');
    }
  }

  async getEstadisticas() {
    try {
      const [total, tiposIdentificacion] = await Promise.all([
        this.prisma.infractores_no_registrados.count(),
        this.prisma.infractores_no_registrados.groupBy({
          by: ['tipoIdentificacion'],
          _count: {
            idInfractorNoRegistrado: true,
          },
          orderBy: {
            _count: {
              idInfractorNoRegistrado: 'desc',
            },
          },
          take: 10,
        }),
      ]);

      return {
        success: true,
        message: 'Estadísticas obtenidas exitosamente',
        data: {
          total,
          porTipoIdentificacion: tiposIdentificacion.map(tipo => ({
            tipo: tipo.tipoIdentificacion || 'Sin especificar',
            cantidad: tipo._count.idInfractorNoRegistrado,
          })),
        },
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener estadísticas');
    }
  }

  // Método alias para obtenerEstadisticas (compatibilidad con controlador)
  async obtenerEstadisticas() {
    return this.getEstadisticas();
  }

  // Método alias para searchByName (compatibilidad con controlador)
  async searchByName(nombre: string) {
    return this.findByNombre(nombre);
  }

  // Método sobrecargado para findByIdentificacion con dos parámetros
  async findByIdentificacion(tipoIdentificacion: string, numeroIdentificacion?: string) {
    try {
      if (!tipoIdentificacion || tipoIdentificacion.trim().length === 0) {
        throw new BadRequestException('El tipo de identificación es requerido');
      }

      const where: any = {
        tipoIdentificacion: tipoIdentificacion,
      };

      // Si se proporciona numeroIdentificacion, agregarlo al filtro
      if (numeroIdentificacion && numeroIdentificacion.trim().length > 0) {
        where.numeroIdentificacion = numeroIdentificacion.trim();
      }

      const infractores = await this.prisma.infractores_no_registrados.findMany({
        where,
        include: {
          infracciones: {
            select: {
              idInfraccion: true,
              folio: true,
              fechaHora: true,
              montoInfraccion: true,
            },
            orderBy: { fechaHora: 'desc' },
            take: 3,
          },
        },
        orderBy: { fechaRegistro: 'desc' },
      });

      const messageBase = numeroIdentificacion 
        ? `Infractores encontrados con tipo: ${tipoIdentificacion} y número: ${numeroIdentificacion}`
        : `Infractores encontrados con tipo de identificación: ${tipoIdentificacion}`;

      return {
        success: true,
        message: messageBase,
        data: {
          tipoIdentificacion,
          numeroIdentificacion: numeroIdentificacion || null,
          infractores,
          total: infractores.length,
        },
      };
    } catch (error) {
      console.error('Error en búsqueda por identificación:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor en búsqueda por identificación');
    }
  }
}
