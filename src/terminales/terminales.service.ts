import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateTerminalDto } from './dto/create-terminal.dto';
import { UpdateTerminalDto } from './dto/update-terminal.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class TerminalesService {
  constructor(
    private prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(createTerminalDto: CreateTerminalDto) {
    try {
      // Generar código automáticamente
      const codigo = await this.codigoGenerator.generarCodigo('terminales');

      // Verificar número de serie único si se proporciona
      if (createTerminalDto.numeroSerie) {
        const terminalConSerie = await this.prisma.terminales.findFirst({
          where: { numeroSerie: createTerminalDto.numeroSerie },
        });

        if (terminalConSerie) {
          throw new ConflictException(`Ya existe una terminal con el número de serie: ${createTerminalDto.numeroSerie}`);
        }
      }

      // Validar caja si se proporciona
      if (createTerminalDto.idCaja) {
        const cajaExists = await this.prisma.cajas.findUnique({
          where: { idCaja: createTerminalDto.idCaja },
        });

        if (!cajaExists) {
          throw new BadRequestException('La caja con el id proporcionado no es válida');
        }
      }

      // Preparar datos para crear la terminal
      const terminalData: Prisma.terminalesCreateInput = {
        codigo,
        nombre: createTerminalDto.nombre,
        descripcion: createTerminalDto.descripcion,
        tipoTerminal: createTerminalDto.tipoTerminal,
        numeroSerie: createTerminalDto.numeroSerie,
        macAddress: createTerminalDto.macAddress,
        ipAsignada: createTerminalDto.ipAsignada,
        ubicacionFisica: createTerminalDto.ubicacionFisica,
        idCaja: createTerminalDto.idCaja,
        idUsuarioAsignado: createTerminalDto.idUsuarioAsignado,
        activa: createTerminalDto.activa ?? true,
        fechaCreacion: new Date(),
        fechaUltimaActualizacion: new Date(),
        idUsuarioCreacion: createTerminalDto.idUsuarioCreacion,
        idUsuarioUltimaActualizacion: createTerminalDto.idUsuarioUltimaActualizacion,
      };

      const terminal = await this.prisma.terminales.create({
        data: terminalData,
      });

      return {
        success: true,
        message: 'Terminal creada exitosamente',
        data: terminal,
      };
    } catch (error) {
      console.error('Error al crear terminal:', error);
      if (error instanceof ConflictException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al crear la terminal');
    }
  }

  async findAll(page: number = 1, limit: number = 10) {
    try {
      const skip = (page - 1) * limit;

      const [terminales, total] = await Promise.all([
        this.prisma.terminales.findMany({
          skip,
          take: limit,
          orderBy: { fechaCreacion: 'desc' },
          include: {
            infracciones: {
              take: 5,
              orderBy: { fechaHora: 'desc' },
              select: {
                idInfraccion: true,
                folio: true,
                fechaHora: true,
              },
            },
            pagos: {
              take: 5,
              orderBy: { fechaPago: 'desc' },
              select: {
                idPago: true,
                folioPago: true,
                fechaPago: true,
              },
            },
          },
        }),
        this.prisma.terminales.count(),
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        success: true,
        message: 'Terminales obtenidas exitosamente',
        data: {
          terminales,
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
      console.error('Error al obtener terminales:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener las terminales');
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la terminal debe ser un número válido mayor a 0');
      }

      const terminal = await this.prisma.terminales.findUnique({
        where: { idTerminal: id },
        include: {
          infracciones: {
            take: 10,
            orderBy: { fechaHora: 'desc' },
            select: {
              idInfraccion: true,
              folio: true,
              fechaHora: true,
              montoInfraccion: true,
            },
          },
          pagos: {
            take: 10,
            orderBy: { fechaPago: 'desc' },
            select: {
              idPago: true,
              folioPago: true,
              fechaPago: true,
              total: true,
            },
          },
        },
      });

      if (!terminal) {
        throw new NotFoundException(`Terminal con ID ${id} no encontrada`);
      }

      return {
        success: true,
        message: 'Terminal obtenida exitosamente',
        data: terminal,
      };
    } catch (error) {
      console.error('Error al obtener terminal:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al obtener la terminal');
    }
  }

  async findByTipo(tipo: string) {
    try {
      if (!tipo || tipo.trim().length === 0) {
        throw new BadRequestException('El tipo de terminal es requerido');
      }

      const terminales = await this.prisma.terminales.findMany({
        where: {
          tipoTerminal: tipo,
          activa: true,
        },
        orderBy: { nombre: 'asc' },
      });

      return {
        success: true,
        message: `Terminales de tipo ${tipo} obtenidas exitosamente`,
        data: {
          tipo,
          terminales,
          total: terminales.length,
        },
      };
    } catch (error) {
      console.error('Error en búsqueda por tipo:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor en búsqueda por tipo');
    }
  }

  async findByNumeroSerie(numeroSerie: string) {
    try {
      if (!numeroSerie || numeroSerie.trim().length === 0) {
        throw new BadRequestException('El número de serie es requerido');
      }

      const terminal = await this.prisma.terminales.findFirst({
        where: { numeroSerie: numeroSerie.trim() },
      });

      if (!terminal) {
        throw new NotFoundException(`Terminal con número de serie ${numeroSerie} no encontrada`);
      }

      return {
        success: true,
        message: 'Terminal encontrada exitosamente',
        data: terminal,
      };
    } catch (error) {
      console.error('Error al buscar por número de serie:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al buscar por número de serie');
    }
  }

  async getEstadisticas() {
    try {
      const [
        total,
        activas,
        inactivas,
        porTipo,
        conCaja,
        sinCaja,
      ] = await Promise.all([
        this.prisma.terminales.count(),
        this.prisma.terminales.count({ where: { activa: true } }),
        this.prisma.terminales.count({ where: { activa: false } }),
        
        this.prisma.terminales.groupBy({
          by: ['tipoTerminal'],
          _count: {
            idTerminal: true,
          },
        }),
        
        this.prisma.terminales.count({ where: { idCaja: { not: null } } }),
        this.prisma.terminales.count({ where: { idCaja: null } }),
      ]);

      const estadisticasPorTipo = porTipo.map(grupo => ({
        tipo: grupo.tipoTerminal,
        cantidad: grupo._count?.idTerminal || 0,
      }));

      return {
        success: true,
        message: 'Estadísticas obtenidas exitosamente',
        data: {
          total,
          activas,
          inactivas,
          porcentajeActivas: total > 0 ? ((activas / total) * 100).toFixed(2) : '0',
          conCaja,
          sinCaja,
          porcentajeConCaja: total > 0 ? ((conCaja / total) * 100).toFixed(2) : '0',
          porTipo: estadisticasPorTipo,
        },
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener estadísticas');
    }
  }

  async update(id: number, updateTerminalDto: UpdateTerminalDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la terminal debe ser un número válido mayor a 0');
      }

      // Verificar que la terminal existe
      const terminalExistente = await this.prisma.terminales.findUnique({
        where: { idTerminal: id },
      });

      if (!terminalExistente) {
        throw new NotFoundException(`Terminal con ID ${id} no encontrada`);
      }

      // Verificar número de serie único si se está actualizando
      if (updateTerminalDto.numeroSerie && updateTerminalDto.numeroSerie !== terminalExistente.numeroSerie) {
        const terminalConSerie = await this.prisma.terminales.findFirst({
          where: { numeroSerie: updateTerminalDto.numeroSerie },
        });

        if (terminalConSerie) {
          throw new ConflictException(`Ya existe otra terminal con el número de serie: ${updateTerminalDto.numeroSerie}`);
        }
      }

      // Validar caja si se está actualizando
      if (updateTerminalDto.idCaja && updateTerminalDto.idCaja !== terminalExistente.idCaja) {
        const cajaExists = await this.prisma.cajas.findUnique({
          where: { idCaja: updateTerminalDto.idCaja },
        });

        if (!cajaExists) {
          throw new BadRequestException('La caja con el id proporcionado no es válida');
        }
      }

      // Preparar datos para actualización
      const updateData: Prisma.terminalesUpdateInput = {
        ...updateTerminalDto,
        fechaUltimaActualizacion: new Date(),
      };

      // Remover campos undefined para evitar sobrescribir con valores nulos
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      const terminalActualizada = await this.prisma.terminales.update({
        where: { idTerminal: id },
        data: updateData,
      });

      return {
        success: true,
        message: 'Terminal actualizada exitosamente',
        data: terminalActualizada,
      };
    } catch (error) {
      console.error('Error al actualizar terminal:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException || error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al actualizar la terminal');
    }
  }

  async remove(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la terminal debe ser un número válido mayor a 0');
      }

      // Verificar que la terminal existe
      const terminalExistente = await this.prisma.terminales.findUnique({
        where: { idTerminal: id },
        include: {
          infracciones: true,
          pagos: true,
        },
      });

      if (!terminalExistente) {
        throw new NotFoundException(`Terminal con ID ${id} no encontrada`);
      }

      // Verificar si hay registros dependientes
      const tieneRegistrosDependientes = 
        terminalExistente.infracciones.length > 0 || 
        terminalExistente.pagos.length > 0;

      if (tieneRegistrosDependientes) {
        // Hacer eliminación lógica
        const terminalDesactivada = await this.prisma.terminales.update({
          where: { idTerminal: id },
          data: {
            activa: false,
            fechaUltimaActualizacion: new Date(),
          },
        });

        return {
          success: true,
          message: 'Terminal desactivada exitosamente (eliminación lógica)',
          data: {
            terminal: terminalDesactivada,
            tipoEliminacion: 'logica',
            registrosDependientes: {
              infracciones: terminalExistente.infracciones.length,
              pagos: terminalExistente.pagos.length,
            },
          },
        };
      } else {
        // Permitir eliminación física
        await this.prisma.terminales.delete({
          where: { idTerminal: id },
        });

        return {
          success: true,
          message: 'Terminal eliminada permanentemente',
          data: {
            idTerminal: id,
            tipoEliminacion: 'fisica',
          },
        };
      }
    } catch (error) {
      console.error('Error al eliminar terminal:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al eliminar la terminal');
    }
  }

  async buscarPorCodigo(codigo: string) {
    try {
      if (!codigo || codigo.trim().length === 0) {
        throw new BadRequestException('El código es requerido para la búsqueda');
      }

      const terminales = await this.prisma.terminales.findMany({
        where: {
          codigo: {
            contains: codigo.trim(),
            mode: 'insensitive',
          },
          activa: true,
        },
        orderBy: { codigo: 'asc' },
        take: 20,
      });

      return {
        success: true,
        message: `Terminales encontradas con código: ${codigo}`,
        data: {
          codigo: codigo.trim(),
          terminales,
          total: terminales.length,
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

      const terminales = await this.prisma.terminales.findMany({
        where: {
          nombre: {
            contains: nombre.trim(),
            mode: 'insensitive',
          },
          activa: true,
        },
        orderBy: { nombre: 'asc' },
        take: 20,
      });

      return {
        success: true,
        message: `Terminales encontradas con nombre: ${nombre}`,
        data: {
          nombre: nombre.trim(),
          terminales,
          total: terminales.length,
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

  async actualizarEstadoConexion(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID de la terminal debe ser un número válido mayor a 0');
      }

      const terminal = await this.prisma.terminales.findUnique({
        where: { idTerminal: id },
      });

      if (!terminal) {
        throw new NotFoundException(`Terminal con ID ${id} no encontrada`);
      }

      const terminalActualizada = await this.prisma.terminales.update({
        where: { idTerminal: id },
        data: {
          fechaUltimaConexion: new Date(),
          fechaUltimaActualizacion: new Date(),
        },
      });

      return {
        success: true,
        message: 'Estado de conexión actualizado exitosamente',
        data: terminalActualizada,
      };
    } catch (error) {
      console.error('Error al actualizar estado de conexión:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al actualizar estado de conexión');
    }
  }
}
