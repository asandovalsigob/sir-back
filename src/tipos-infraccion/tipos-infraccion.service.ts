import { Injectable, NotFoundException, ConflictException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateTipoInfraccionDto } from './dto/create-tipo-infraccion.dto';
import { UpdateTipoInfraccionDto } from './dto/update-tipo-infraccion.dto';
import { Prisma } from '@prisma/client';
import { FiltrarTiposInfraccionDto } from './dto/filtrar-tipos-infraccion.dto';

@Injectable()
export class TiposInfraccionService {
  constructor(private prisma: PrismaService) {}

  async create(createTipoInfraccionDto: CreateTipoInfraccionDto) {
    try {
      // Verificar que no exista un tipo de infracción con el mismo código
      const tipoExistente = await this.prisma.tipos_infraccion.findFirst({
        where: { codigo: createTipoInfraccionDto.codigo },
      });

      if (tipoExistente) {
        throw new ConflictException(`Ya existe un tipo de infracción con el código: ${createTipoInfraccionDto.codigo}`);
      }

      const tipoInfraccionData: Prisma.tipos_infraccionCreateInput = {
        codigo: createTipoInfraccionDto.codigo,
        nombre: createTipoInfraccionDto.nombre,
        descripcion: createTipoInfraccionDto.descripcion,
        requiereVehiculo: createTipoInfraccionDto.requiereVehiculo,
        activo: createTipoInfraccionDto.activo ?? true,
        fechaCreacion: new Date(),
        idUsuarioCreacion: createTipoInfraccionDto.idUsuarioCreacion,
      };

      const tipoInfraccion = await this.prisma.tipos_infraccion.create({
        data: tipoInfraccionData,
      });

      return {
        success: true,
        message: 'Tipo de infracción creado exitosamente',
        data: tipoInfraccion,
      };
    } catch (error) {
      console.error('Error al crear tipo de infracción:', error);
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al crear el tipo de infracción');
    }
  }

  async findAll(filtros?: FiltrarTiposInfraccionDto) {
    try {
      const where: any = {};
      let page = 1;
      let pageSize = 10;

      if (filtros) {
        if (filtros.nombre) {
          where.nombre = { contains: filtros.nombre, mode: 'insensitive' };
        }
        if (filtros.codigo) {
          where.codigo = { contains: filtros.codigo, mode: 'insensitive' };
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

      const [tiposInfraccion, total] = await Promise.all([
        this.prisma.tipos_infraccion.findMany({
          where,
          skip,
          take,
          orderBy: { fechaCreacion: 'desc' },
        }),
        this.prisma.tipos_infraccion.count({ where }),
      ]);

      const totalPages = Math.ceil(total / pageSize);

      return {
        success: true,
        message: 'Tipos de infracción obtenidos exitosamente',
        data: {
          tiposInfraccion,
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
      console.error('Error al obtener tipos de infracción:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener los tipos de infracción');
    }
  }

  async findActive() {
    try {
      const tiposInfraccion = await this.prisma.tipos_infraccion.findMany({
        where: { activo: true },
        orderBy: { nombre: 'asc' },
      });

      return {
        success: true,
        message: 'Tipos de infracción activos obtenidos exitosamente',
        data: tiposInfraccion,
      };
    } catch (error) {
      console.error('Error al obtener tipos de infracción activos:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener los tipos de infracción activos');
    }
  }

  async findByRequiereVehiculo(requiereVehiculo: boolean) {
    try {
      const tiposInfraccion = await this.prisma.tipos_infraccion.findMany({
        where: { 
          requiereVehiculo,
          activo: true 
        },
        orderBy: { nombre: 'asc' },
      });

      return {
        success: true,
        message: `Tipos de infracción que ${requiereVehiculo ? 'requieren' : 'no requieren'} vehículo obtenidos exitosamente`,
        data: {
          requiereVehiculo,
          tiposInfraccion,
          total: tiposInfraccion.length,
        },
      };
    } catch (error) {
      console.error('Error en búsqueda por requiere vehículo:', error);
      throw new InternalServerErrorException('Error interno del servidor en búsqueda por requerimiento de vehículo');
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del tipo de infracción debe ser un número válido mayor a 0');
      }

      const tipoInfraccion = await this.prisma.tipos_infraccion.findUnique({
        where: { idTipoInfraccion: id },
        include: {
          infracciones: {
            take: 5, // Solo las últimas 5 infracciones para evitar sobrecarga
            orderBy: { fechaHora: 'desc' },
            select: {
              idInfraccion: true,
              folio: true,
              fechaHora: true,
              montoInfraccion: true,
            },
          },
        },
      });

      if (!tipoInfraccion) {
        throw new NotFoundException(`Tipo de infracción con ID ${id} no encontrado`);
      }

      return {
        success: true,
        message: 'Tipo de infracción obtenido exitosamente',
        data: tipoInfraccion,
      };
    } catch (error) {
      console.error('Error al obtener tipo de infracción:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al obtener el tipo de infracción');
    }
  }

  async update(id: number, updateTipoInfraccionDto: UpdateTipoInfraccionDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del tipo de infracción debe ser un número válido mayor a 0');
      }

      // Verificar que el tipo de infracción existe
      const tipoExistente = await this.prisma.tipos_infraccion.findUnique({
        where: { idTipoInfraccion: id },
      });

      if (!tipoExistente) {
        throw new NotFoundException(`Tipo de infracción con ID ${id} no encontrado`);
      }

      // Si se actualiza el código, verificar que no exista otro con el mismo código
      if (updateTipoInfraccionDto.codigo) {
        const tipoConMismoCodigo = await this.prisma.tipos_infraccion.findFirst({
          where: { 
            codigo: updateTipoInfraccionDto.codigo,
            idTipoInfraccion: { not: id }
          },
        });

        if (tipoConMismoCodigo) {
          throw new ConflictException(`Ya existe otro tipo de infracción con el código: ${updateTipoInfraccionDto.codigo}`);
        }
      }

      // Preparar datos para actualización
      const updateData: Prisma.tipos_infraccionUpdateInput = {
        ...updateTipoInfraccionDto,
        fechaUltimaActualizacion: new Date(),
      };

      // Remover campos undefined para evitar sobrescribir con valores nulos
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      const tipoInfraccionActualizado = await this.prisma.tipos_infraccion.update({
        where: { idTipoInfraccion: id },
        data: updateData,
      });

      return {
        success: true,
        message: 'Tipo de infracción actualizado exitosamente',
        data: tipoInfraccionActualizado,
      };
    } catch (error) {
      console.error('Error al actualizar tipo de infracción:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException || error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al actualizar el tipo de infracción');
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del tipo de infracción debe ser un número válido mayor a 0');
      }

      // Verificar que el tipo de infracción existe
      const tipoExistente = await this.prisma.tipos_infraccion.findUnique({
        where: { idTipoInfraccion: id },
      });

      if (!tipoExistente) {
        throw new NotFoundException(`Tipo de infracción con ID ${id} no encontrado`);
      }

      // Verificar si hay infracciones que usen este tipo
      const infraccionesAsociadas = await this.prisma.infracciones.count({
        where: { idTipoInfraccion: id }
      });

      if (infraccionesAsociadas > 0) {
        // Si hay infracciones, hacer eliminación lógica
        const tipoInfraccionDesactivado = await this.prisma.tipos_infraccion.update({
          where: { idTipoInfraccion: id },
          data: { 
            activo: false,
            fechaUltimaActualizacion: new Date(),
          },
        });

        return {
          success: true,
          message: `Tipo de infracción desactivado (eliminación lógica). Hay ${infraccionesAsociadas} infracciones asociadas`,
          data: {
            ...tipoInfraccionDesactivado,
            infraccionesAsociadas,
            tipoEliminacion: 'logica',
          },
        };
      } else {
        // Si no hay infracciones, permitir eliminación física
        await this.prisma.tipos_infraccion.delete({
          where: { idTipoInfraccion: id },
        });

        return {
          success: true,
          message: 'Tipo de infracción eliminado permanentemente',
          data: {
            idTipoInfraccion: id,
            tipoEliminacion: 'fisica',
          },
        };
      }
    } catch (error) {
      console.error('Error al eliminar tipo de infracción:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al eliminar el tipo de infracción');
    }
  }

  async getEstadisticas() {
    try {
      const [total, activos, inactivos, requierenVehiculo, noRequierenVehiculo] = await Promise.all([
        this.prisma.tipos_infraccion.count(),
        this.prisma.tipos_infraccion.count({ where: { activo: true } }),
        this.prisma.tipos_infraccion.count({ where: { activo: false } }),
        this.prisma.tipos_infraccion.count({ 
          where: { 
            requiereVehiculo: true,
            activo: true 
          } 
        }),
        this.prisma.tipos_infraccion.count({ 
          where: { 
            requiereVehiculo: false,
            activo: true 
          } 
        }),
      ]);

      return {
        success: true,
        message: 'Estadísticas obtenidas exitosamente',
        data: {
          total,
          activos,
          inactivos,
          porcentajeActivos: total > 0 ? ((activos / total) * 100).toFixed(2) : '0',
          requierenVehiculo,
          noRequierenVehiculo,
          porcentajeRequierenVehiculo: activos > 0 ? ((requierenVehiculo / activos) * 100).toFixed(2) : '0',
        },
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener estadísticas');
    }
  }

  async buscarPorCodigo(codigo: string) {
    try {
      if (!codigo || codigo.trim().length === 0) {
        throw new BadRequestException('El código es requerido para la búsqueda');
      }

      const tiposInfraccion = await this.prisma.tipos_infraccion.findMany({
        where: {
          codigo: {
            contains: codigo.trim(),
            mode: 'insensitive',
          },
          activo: true,
        },
        orderBy: { codigo: 'asc' },
        take: 20, // Limitar resultados
      });

      return {
        success: true,
        message: `Tipos de infracción encontrados con código: ${codigo}`,
        data: {
          codigo: codigo.trim(),
          tiposInfraccion,
          total: tiposInfraccion.length,
        },
      };
    } catch (error) {
      console.error('Error en búsqueda por código:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor en búsqueda por código');
    }
  }

  async buscarPorNombre(nombre: string) {
    try {
      if (!nombre || nombre.trim().length === 0) {
        throw new BadRequestException('El nombre es requerido para la búsqueda');
      }

      const tiposInfraccion = await this.prisma.tipos_infraccion.findMany({
        where: {
          nombre: {
            contains: nombre.trim(),
            mode: 'insensitive',
          },
          activo: true,
        },
        orderBy: { nombre: 'asc' },
        take: 20, // Limitar resultados
      });

      return {
        success: true,
        message: `Tipos de infracción encontrados con nombre: ${nombre}`,
        data: {
          nombre: nombre.trim(),
          tiposInfraccion,
          total: tiposInfraccion.length,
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
}
