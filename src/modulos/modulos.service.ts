import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateModuloDto } from './dto/create-modulo.dto';
import { UpdateModuloDto } from './dto/update-modulo.dto';
import { FiltrarModulosDto } from './dto/filtrar-modulos.dto';

@Injectable()
export class ModulosService {
  constructor(private prisma: PrismaService) {}

  async create(createModuloDto: CreateModuloDto) {
    // Verificar que el código no exista
    const moduloExistente = await this.prisma.modulos.findUnique({
      where: { codigo: createModuloDto.codigo },
    });

    if (moduloExistente) {
      throw new ConflictException('Ya existe un módulo con este código');
    }

    const modulo = await this.prisma.modulos.create({
      data: {
        codigo: createModuloDto.codigo,
        nombre: createModuloDto.nombre,
        descripcion: createModuloDto.descripcion,
        icono: createModuloDto.icono,
        categoria: createModuloDto.categoria,
        subcategoria: createModuloDto.subcategoria,
        path: createModuloDto.path,
        orden_visualizacion: createModuloDto.orden_visualizacion ?? 1,
        activo: createModuloDto.activo ?? true,
      },
    });

    return modulo;
  }

  async findAll(filtros?: FiltrarModulosDto) {
    const where: any = {};

    if (filtros) {
      if (filtros.categoria) {
        where.categoria = filtros.categoria;
      }

      if (filtros.subcategoria) {
        where.subcategoria = filtros.subcategoria;
      }
      
      if (filtros.activo !== undefined) {
        where.activo = filtros.activo;
      }

      if (filtros.buscar) {
        where.OR = [
          { codigo: { contains: filtros.buscar, mode: 'insensitive' } },
          { nombre: { contains: filtros.buscar, mode: 'insensitive' } },
          { descripcion: { contains: filtros.buscar, mode: 'insensitive' } },
          { path: { contains: filtros.buscar, mode: 'insensitive' } },
        ];
      }
    }

    return this.prisma.modulos.findMany({
      where,
      orderBy: [
        { orden_visualizacion: 'asc' },
        { nombre: 'asc' }
      ],
      include: {
        _count: {
          select: {
            modulo_acciones: true,
            plan_modulos: true,
          },
        },
      },
    });
  }

  async findOne(id: number) {
    const modulo = await this.prisma.modulos.findUnique({
      where: { id_modulo: id },
      include: {
        modulo_acciones: {
          where: { activo: true },
          orderBy: [
            { orden_visualizacion: 'asc' },
            { nombre: 'asc' }
          ],
        },
        plan_modulos: {
          include: {
            planes: {
              select: {
                id_plan: true,
                codigo: true,
                nombre: true,
                activo: true,
              },
            },
          },
        },
        _count: {
          select: {
            modulo_acciones: true,
            plan_modulos: true,
          },
        },
      },
    });

    if (!modulo) {
      throw new NotFoundException('Módulo no encontrado');
    }

    return modulo;
  }

  async update(id: number, updateModuloDto: UpdateModuloDto) {
    // Verificar que el módulo existe
    const moduloExistente = await this.prisma.modulos.findUnique({
      where: { id_modulo: id },
    });

    if (!moduloExistente) {
      throw new NotFoundException('Módulo no encontrado');
    }

    // Si se actualiza el código, verificar que no exista otro con el mismo código
    if (updateModuloDto.codigo && updateModuloDto.codigo !== moduloExistente.codigo) {
      const moduloConCodigo = await this.prisma.modulos.findUnique({
        where: { codigo: updateModuloDto.codigo },
      });

      if (moduloConCodigo) {
        throw new ConflictException('Ya existe un módulo con este código');
      }
    }

    const modulo = await this.prisma.modulos.update({
      where: { id_modulo: id },
      data: {
        ...(updateModuloDto.codigo && { codigo: updateModuloDto.codigo }),
        ...(updateModuloDto.nombre && { nombre: updateModuloDto.nombre }),
        ...(updateModuloDto.descripcion !== undefined && { descripcion: updateModuloDto.descripcion }),
        ...(updateModuloDto.icono !== undefined && { icono: updateModuloDto.icono }),
        ...(updateModuloDto.categoria !== undefined && { categoria: updateModuloDto.categoria }),
        ...(updateModuloDto.subcategoria !== undefined && { subcategoria: updateModuloDto.subcategoria }),
        ...(updateModuloDto.path !== undefined && { path: updateModuloDto.path }),
        ...(updateModuloDto.orden_visualizacion !== undefined && { orden_visualizacion: updateModuloDto.orden_visualizacion }),
        ...(updateModuloDto.activo !== undefined && { activo: updateModuloDto.activo }),
      },
    });

    return modulo;
  }

  async remove(id: number) {
    const modulo = await this.prisma.modulos.findUnique({
      where: { id_modulo: id },
      include: {
        _count: {
          select: {
            modulo_acciones: { where: { activo: true } },
            plan_modulos: true,
          },
        },
      },
    });

    if (!modulo) {
      throw new NotFoundException('Módulo no encontrado');
    }

    // Verificar si el módulo tiene modulo_acciones activas
    if (modulo._count.modulo_acciones > 0) {
      throw new ConflictException(
        'No se puede eliminar el módulo porque tiene modulo_acciones activas'
      );
    }

    // Verificar si el módulo está en planes
    if (modulo._count.plan_modulos > 0) {
      throw new ConflictException(
        'No se puede eliminar el módulo porque está asociado a planes'
      );
    }

    // Realizar soft delete
    const moduloEliminado = await this.prisma.modulos.update({
      where: { id_modulo: id },
      data: { activo: false },
    });

    return {
      message: 'Módulo eliminado correctamente',
      modulo: moduloEliminado,
    };
  }

  async obtenerCategorias() {
    const categorias = await this.prisma.modulos.findMany({
      where: { 
        activo: true,
        categoria: { not: null }
      },
      select: { categoria: true },
      distinct: ['categoria'],
      orderBy: { categoria: 'asc' },
    });

    return categorias.map(c => c.categoria).filter(Boolean);
  }

  async obtenerSubcategorias(categoria?: string) {
    const where: any = {
      activo: true,
      subcategoria: { not: null }
    };

    if (categoria) {
      where.categoria = categoria;
    }

    const subcategorias = await this.prisma.modulos.findMany({
      where,
      select: { subcategoria: true },
      distinct: ['subcategoria'],
      orderBy: { subcategoria: 'asc' },
    });

    return subcategorias.map(s => s.subcategoria).filter(Boolean);
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.modulos.count();
    const activos = await this.prisma.modulos.count({ where: { activo: true } });
    const inactivos = total - activos;

    const porCategoria = await this.prisma.modulos.groupBy({
      by: ['categoria'],
      where: { activo: true },
      _count: true,
    });

    return {
      total,
      activos,
      inactivos,
      distribucionPorCategoria: porCategoria,
    };
  }

  async findActiveModules() {
    return this.prisma.modulos.findMany({
      where: { activo: true },
      orderBy: [
        { orden_visualizacion: 'asc' },
        { nombre: 'asc' }
      ],
      include: {
        _count: {
          select: {
            modulo_acciones: { where: { activo: true } },
          },
        },
      },
    });
  }
}
