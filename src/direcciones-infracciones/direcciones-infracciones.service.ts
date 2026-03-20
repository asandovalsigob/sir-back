import { Injectable, NotFoundException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateDireccionInfraccionDto } from './dto/create-direccion-infraccion.dto';
import { UpdateDireccionInfraccionDto } from './dto/update-direccion-infraccion.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class DireccionesInfraccionesService {
  constructor(private prisma: PrismaService) {}

  async create(createDireccionInfraccionDto: CreateDireccionInfraccionDto) {
    try {
      // Validar que el idUsuarioCreacion está presente
      if (!createDireccionInfraccionDto.idUsuarioCreacion) {
        throw new BadRequestException('El ID del usuario de creación es requerido');
      }

      const direccionData: Prisma.direcciones_infraccionesCreateInput = {
        calle: createDireccionInfraccionDto.calle,
        numeroExterior: createDireccionInfraccionDto.numeroExterior,
        colonia: createDireccionInfraccionDto.colonia,
        municipio: createDireccionInfraccionDto.municipio,
        estado: createDireccionInfraccionDto.estado,
        codigoPostal: createDireccionInfraccionDto.codigoPostal,
        entreCalle1: createDireccionInfraccionDto.entreCalle1,
        entreCalle2: createDireccionInfraccionDto.entreCalle2,
        referencias: createDireccionInfraccionDto.referencias,
        latitud: createDireccionInfraccionDto.latitud,
        longitud: createDireccionInfraccionDto.longitud,
        fechaRegistro: new Date(),
        idUsuarioCreacion: createDireccionInfraccionDto.idUsuarioCreacion
      };

      const direccion = await this.prisma.direcciones_infracciones.create({
        data: direccionData,
      });

      return {
        success: true,
        message: 'Dirección de infracción creada exitosamente',
        data: direccion,
      };
    } catch (error) {
      console.error('Error al crear dirección de infracción:', error);
      throw new InternalServerErrorException('Error interno del servidor al crear la dirección');
    }
  }

  async findAll(page: number = 1, limit: number = 10, activo?: boolean) {
    try {
      const skip = (page - 1) * limit;
      
      const where: any = {};
      // Nota: El modelo direcciones_infracciones no tiene campo 'activo'
      // Se mantuvo el parámetro para compatibilidad con el controlador
      // pero no se aplica filtro

      const [direcciones, total] = await Promise.all([
        this.prisma.direcciones_infracciones.findMany({
          where,
          skip,
          take: limit,
          orderBy: { fechaRegistro: 'desc' },
        }),
        this.prisma.direcciones_infracciones.count({ where }),
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        success: true,
        message: 'Direcciones obtenidas exitosamente',
        data: {
          direcciones,
          pagination: {
            total,
            totalPages,
            currentPage: page,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
          },
        },
      };
    } catch (error) {
      console.error('Error al obtener direcciones:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener las direcciones');
    }
  }

  async findByArea(latitudMin: number, latitudMax: number, longitudMin: number, longitudMax?: number) {
    try {
      // Validar parámetros de entrada
      if (latitudMin === undefined || latitudMax === undefined || longitudMin === undefined) {
        throw new BadRequestException('latitudMin, latitudMax y longitudMin son requeridos');
      }

      // Si longitudMax no se proporciona, usar longitudMin como punto central y calcular un área
      const longMax = longitudMax !== undefined ? longitudMax : longitudMin + 0.01;
      const longMin = longitudMax !== undefined ? longitudMin : longitudMin - 0.01;

      if (latitudMin < -90 || latitudMin > 90 || latitudMax < -90 || latitudMax > 90) {
        throw new BadRequestException('Latitudes deben estar entre -90 y 90 grados');
      }

      if (longMin < -180 || longMin > 180 || longMax < -180 || longMax > 180) {
        throw new BadRequestException('Longitudes deben estar entre -180 y 180 grados');
      }

      if (latitudMin > latitudMax) {
        throw new BadRequestException('latitudMin debe ser menor que latitudMax');
      }

      if (longMin > longMax) {
        throw new BadRequestException('longitudMin debe ser menor que longitudMax');
      }

      // Consulta usando rango de coordenadas
      const direcciones = await this.prisma.direcciones_infracciones.findMany({
        where: {
          AND: [
            { latitud: { gte: latitudMin, lte: latitudMax } },
            { longitud: { gte: longMin, lte: longMax } }
          ]
        },
        orderBy: { fechaRegistro: 'desc' },
      });

      return {
        success: true,
        message: `Direcciones encontradas en el área especificada`,
        data: {
          area: { latitudMin, latitudMax, longitudMin: longMin, longitudMax: longMax },
          direcciones,
          total: direcciones.length,
        },
      };
    } catch (error) {
      console.error('Error en búsqueda por área:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor en búsqueda por área');
    }
  }

  async findByColonia(colonia: string) {
    try {
      if (!colonia || colonia.trim().length === 0) {
        throw new BadRequestException('El nombre de la colonia es requerido');
      }

      const direcciones = await this.prisma.direcciones_infracciones.findMany({
        where: {
          colonia: {
            contains: colonia.trim(),
            mode: 'insensitive',
          },
        },
        orderBy: { fechaRegistro: 'desc' },
        take: 100, // Limitar resultados para evitar sobrecarga
      });

      return {
        success: true,
        message: `Direcciones encontradas en la colonia: ${colonia}`,
        data: {
          colonia: colonia.trim(),
          direcciones,
          total: direcciones.length,
        },
      };
    } catch (error) {
      console.error('Error en búsqueda por colonia:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor en búsqueda por colonia');
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la dirección debe ser un número válido mayor a 0');
      }

      const direccion = await this.prisma.direcciones_infracciones.findUnique({
        where: { idDireccionInfraccion: id },
        include: {
          // Incluir relaciones si existen en el schema
          infracciones: {
            take: 5, // Limitar infracciones relacionadas para mejor rendimiento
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

      if (!direccion) {
        throw new NotFoundException(`Dirección con ID ${id} no encontrada`);
      }

      return {
        success: true,
        message: 'Dirección obtenida exitosamente',
        data: direccion,
      };
    } catch (error) {
      console.error('Error al obtener dirección:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al obtener la dirección');
    }
  }

  async update(id: number, updateDireccionInfraccionDto: UpdateDireccionInfraccionDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la dirección debe ser un número válido mayor a 0');
      }

      // Verificar que la dirección existe
      const direccionExistente = await this.prisma.direcciones_infracciones.findUnique({
        where: { idDireccionInfraccion: id },
      });

      if (!direccionExistente) {
        throw new NotFoundException(`Dirección con ID ${id} no encontrada`);
      }

      // Preparar datos para actualización
      const updateData: Prisma.direcciones_infraccionesUpdateInput = {
        ...updateDireccionInfraccionDto,
        fechaUltimaActualizacion: new Date(),
      };

      // Remover campos undefined para evitar sobrescribir con valores nulos
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      const direccionActualizada = await this.prisma.direcciones_infracciones.update({
        where: { idDireccionInfraccion: id },
        data: updateData,
      });

      return {
        success: true,
        message: 'Dirección actualizada exitosamente',
        data: direccionActualizada,
      };
    } catch (error) {
      console.error('Error al actualizar dirección:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al actualizar la dirección');
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la dirección debe ser un número válido mayor a 0');
      }

      // Verificar que la dirección existe
      const direccionExistente = await this.prisma.direcciones_infracciones.findUnique({
        where: { idDireccionInfraccion: id },
        include: {
          infracciones: {
            select: { idInfraccion: true },
            take: 1,
          },
        },
      });

      if (!direccionExistente) {
        throw new NotFoundException(`Dirección con ID ${id} no encontrada`);
      }

      // Verificar si la dirección tiene infracciones asociadas
      if (direccionExistente.infracciones && direccionExistente.infracciones.length > 0) {
        throw new BadRequestException(
          'No se puede eliminar la dirección porque tiene infracciones asociadas'
        );
      }

      await this.prisma.direcciones_infracciones.delete({
        where: { idDireccionInfraccion: id },
      });

      return {
        success: true,
        message: 'Dirección eliminada exitosamente',
        data: { idDireccionInfraccion: id },
      };
    } catch (error) {
      console.error('Error al eliminar dirección:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al eliminar la dirección');
    }
  }

  async getEstadisticas() {
    try {
      const [total, conCoordenadas, sinCoordenadas, colonias] = await Promise.all([
        this.prisma.direcciones_infracciones.count(),
        this.prisma.direcciones_infracciones.count({
          where: {
            AND: [
              { latitud: { not: null } },
              { longitud: { not: null } },
            ],
          },
        }),
        this.prisma.direcciones_infracciones.count({
          where: {
            OR: [
              { latitud: null },
              { longitud: null },
            ],
          },
        }),
        this.prisma.direcciones_infracciones.groupBy({
          by: ['colonia'],
          where: {
            colonia: { not: null },
          },
          _count: {
            idDireccionInfraccion: true,
          },
          orderBy: {
            _count: {
              idDireccionInfraccion: 'desc',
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
          conCoordenadas,
          sinCoordenadas,
          porcentajeConCoordenadas: total > 0 ? ((conCoordenadas / total) * 100).toFixed(2) : '0',
          topColonias: colonias.map(c => ({
            colonia: c.colonia,
            total: c._count.idDireccionInfraccion,
          })),
        },
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener estadísticas');
    }
  }
}
