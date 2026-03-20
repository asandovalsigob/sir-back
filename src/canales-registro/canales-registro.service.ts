import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateCanalRegistroDto, UpdateCanalRegistroDto } from './dto';

@Injectable()
export class CanalesRegistroService {
  constructor(
    private prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) { }

  async create(createCanalRegistroDto: CreateCanalRegistroDto) {
    try {
      const codigo = await this.codigoGenerator.generarCodigo('canales_registro');

      const canalRegistro = await this.prisma.canales_registro.create({
        data: {
          codigo,
          nombre: createCanalRegistroDto.nombre,
          descripcion: createCanalRegistroDto.descripcion,
          tipoCanal: createCanalRegistroDto.tipo_canal,
          requiereSincronizacion: false,
          activo: createCanalRegistroDto.activo ?? true,
          idUsuarioCreacion: createCanalRegistroDto.id_usuario_ultima_actualizacion || 1,
          idUsuarioUltimaActualizacion: createCanalRegistroDto.id_usuario_ultima_actualizacion,
        },
      });

      return canalRegistro;
    } catch (error) {
      throw new Error(`Error al crear el canal de registro: ${error.message}`);
    }
  }

  async findAll() {
    try {
      return await this.prisma.canales_registro.findMany({
        where: { activo: true },
        orderBy: { nombre: 'asc' },
        include: {
          infracciones: {
            select: {
              idInfraccion: true,
              folio: true,
              fechaHora: true,
            },
            take: 5,
            orderBy: { fechaRegistro: 'desc' },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error al obtener los canales de registro: ${error.message}`);
    }
  }

  async findOne(id: number) {
    try {
      const canalRegistro = await this.prisma.canales_registro.findUnique({
        where: { idCanalRegistro: id },
        include: {
          infracciones: {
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
            orderBy: { fechaRegistro: 'desc' },
          },
        },
      });

      if (!canalRegistro) {
        throw new NotFoundException(`Canal de registro con ID ${id} no encontrado`);
      }

      return canalRegistro;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Error al obtener el canal de registro: ${error.message}`);
    }
  }

  async update(id: number, updateCanalRegistroDto: UpdateCanalRegistroDto) {
    try {
      const existingCanal = await this.prisma.canales_registro.findUnique({
        where: { idCanalRegistro: id },
      });

      if (!existingCanal) {
        throw new NotFoundException(`Canal de registro con ID ${id} no encontrado`);
      }

      const canalActualizado = await this.prisma.canales_registro.update({
        where: { idCanalRegistro: id },
        data: {
          ...(updateCanalRegistroDto.nombre && { nombre: updateCanalRegistroDto.nombre }),
          ...(updateCanalRegistroDto.descripcion !== undefined && { descripcion: updateCanalRegistroDto.descripcion }),
          ...(updateCanalRegistroDto.tipo_canal && { tipoCanal: updateCanalRegistroDto.tipo_canal }),
          ...(updateCanalRegistroDto.activo !== undefined && { activo: updateCanalRegistroDto.activo }),
          fechaUltimaActualizacion: new Date(),
          idUsuarioUltimaActualizacion: updateCanalRegistroDto.id_usuario_ultima_actualizacion,
        },
        include: {
          infracciones: {
            select: {
              idInfraccion: true,
              folio: true,
              fechaHora: true,
            },
            take: 5,
            orderBy: { fechaRegistro: 'desc' },
          },
        },
      });

      return canalActualizado;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Error al actualizar el canal de registro: ${error.message}`);
    }
  }

  async remove(id: number) {
    try {
      const canalRegistro = await this.prisma.canales_registro.findUnique({
        where: { idCanalRegistro: id },
        include: {
          infracciones: { select: { idInfraccion: true } },
        },
      });

      if (!canalRegistro) {
        throw new NotFoundException(`Canal de registro con ID ${id} no encontrado`);
      }

      // Usar eliminación lógica si tiene relaciones
      if (canalRegistro.infracciones.length > 0) {
        const canalDesactivado = await this.prisma.canales_registro.update({
          where: { idCanalRegistro: id },
          data: {
            activo: false,
            fechaUltimaActualizacion: new Date(),
          },
        });
        return {
          message: 'Canal de registro desactivado correctamente (eliminación lógica)',
          canal: canalDesactivado
        };
      } else {
        // Eliminación física si no tiene relaciones
        await this.prisma.canales_registro.delete({
          where: { idCanalRegistro: id },
        });
        return {
          message: 'Canal de registro eliminado correctamente',
          canal: canalRegistro
        };
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Error al eliminar el canal de registro: ${error.message}`);
    }
  }

  async findByTipoCanal(tipoCanal: string) {
    try {
      return await this.prisma.canales_registro.findMany({
        where: {
          tipoCanal: tipoCanal,
          activo: true
        },
        orderBy: { nombre: 'asc' },
      });
    } catch (error) {
      throw new Error(`Error al buscar canales por tipo: ${error.message}`);
    }
  }

  async obtenerEstadisticas() {
    try {
      const [
        totalCanales,
        canalesActivos,
        totalInfracciones,
        estadisticasPorTipo,
        canalesConMasInfracciones
      ] = await Promise.all([
        this.prisma.canales_registro.count(),
        this.prisma.canales_registro.count({ where: { activo: true } }),
        this.prisma.infracciones.count(),
        this.prisma.canales_registro.groupBy({
          by: ['tipoCanal'],
          where: { activo: true },
          _count: { idCanalRegistro: true },
        }),
        this.prisma.canales_registro.findMany({
          where: { activo: true },
          select: {
            idCanalRegistro: true,
            codigo: true,
            nombre: true,
            tipoCanal: true,
            _count: {
              select: {
                infracciones: true,
              },
            },
          },
          orderBy: {
            infracciones: {
              _count: 'desc',
            },
          },
          take: 10,
        }),
      ]);

      return {
        resumen: {
          total_canales: totalCanales,
          canales_activos: canalesActivos,
          canales_inactivos: totalCanales - canalesActivos,
          total_infracciones: totalInfracciones,
        },
        por_tipo: estadisticasPorTipo.map(stat => ({
          tipo_canal: stat.tipoCanal,
          cantidad: stat._count.idCanalRegistro,
        })),
        top_canales_infracciones: canalesConMasInfracciones,
      };
    } catch (error) {
      throw new Error(`Error al obtener estadísticas: ${error.message}`);
    }
  }

  async normalizarCodigo(codigo: string): Promise<string> {
    return codigo.toUpperCase().trim().replace(/\s+/g, '_');
  }

  async findByCodigo(codigo: string) {
    try {
      const canalRegistro = await this.prisma.canales_registro.findUnique({
        where: { codigo },
        include: {
          infracciones: {
            select: {
              idInfraccion: true,
              folio: true,
              fechaHora: true,
            },
            take: 5,
            orderBy: { fechaRegistro: 'desc' },
          },
        },
      });

      if (!canalRegistro) {
        throw new NotFoundException(`Canal de registro con código ${codigo} no encontrado`);
      }

      return canalRegistro;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Error al buscar canal por código: ${error.message}`);
    }
  }

  async filtrarPorEstado(activo: boolean) {
    try {
      return await this.prisma.canales_registro.findMany({
        where: { activo },
        orderBy: { nombre: 'asc' },
        include: {
          _count: {
            select: {
              infracciones: true,
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error al filtrar canales por estado: ${error.message}`);
    }
  }
}
