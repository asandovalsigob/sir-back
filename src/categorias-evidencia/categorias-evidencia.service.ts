import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateCategoriaEvidenciaDto } from './dto/create-categoria-evidencia.dto';
import { UpdateCategoriaEvidenciaDto } from './dto/update-categoria-evidencia.dto';

@Injectable()
export class CategoriasEvidenciaService {
  constructor(
    private prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(createDto: CreateCategoriaEvidenciaDto) {
    const usuarioExiste = await this.prisma.usuarios.findUnique({
      where: { id_usuario: createDto.idUsuarioCreacion },
    });

    if (!usuarioExiste) {
      throw new BadRequestException(
        'El usuario de creación especificado no existe',
      );
    }

    const codigo = await this.codigoGenerator.generarCodigo('categorias_evidencia');

    return await this.prisma.categorias_evidencia.create({
      data: {
        codigo,
        nombre: createDto.nombre,
        descripcion: createDto.descripcion,
        esPublico: createDto.esPublico ?? false,
        idUsuarioCreacion: createDto.idUsuarioCreacion,
      },
    });
  }

  async findAll(activo?: boolean) {
    const where = activo !== undefined ? { activo } : {};

    return await this.prisma.categorias_evidencia.findMany({
      where,
      orderBy: [{ activo: 'desc' }, { nombre: 'asc' }],
    });
  }

  async findOne(id: number) {
    const categoria = await this.prisma.categorias_evidencia.findUnique({
      where: { idCategoriaEvidencia: id },
      include: {
        evidencias_infraccion: {
          select: {
            idEvidencia: true,
            nombreArchivo: true,
            tipoEvidencia: true,
          },
          take: 5,
        },
      },
    });

    if (!categoria) {
      throw new NotFoundException(
        `Categoría de evidencia con ID ${id} no encontrada`,
      );
    }

    return categoria;
  }

  async update(id: number, updateDto: UpdateCategoriaEvidenciaDto) {
    const categoriaExiste = await this.prisma.categorias_evidencia.findUnique({
      where: { idCategoriaEvidencia: id },
    });

    if (!categoriaExiste) {
      throw new NotFoundException(
        `Categoría de evidencia con ID ${id} no encontrada`,
      );
    }

    if (updateDto.idUsuarioUltimaActualizacion) {
      const usuarioExiste = await this.prisma.usuarios.findUnique({
        where: { id_usuario: updateDto.idUsuarioUltimaActualizacion },
      });

      if (!usuarioExiste) {
        throw new BadRequestException(
          'El usuario de actualización especificado no existe',
        );
      }
    }

    return await this.prisma.categorias_evidencia.update({
      where: { idCategoriaEvidencia: id },
      data: {
        ...(updateDto.nombre && { nombre: updateDto.nombre }),
        ...(updateDto.descripcion !== undefined && {
          descripcion: updateDto.descripcion,
        }),
        ...(updateDto.esPublico !== undefined && {
          esPublico: updateDto.esPublico,
        }),
        ...(updateDto.activo !== undefined && { activo: updateDto.activo }),
        ...(updateDto.idUsuarioUltimaActualizacion && {
          idUsuarioUltimaActualizacion: updateDto.idUsuarioUltimaActualizacion,
        }),
        fechaUltimaActualizacion: new Date(),
      },
    });
  }

  async remove(id: number) {
    // Verificar que la categoría exista
    const categoriaExiste = await this.prisma.categorias_evidencia.findUnique({
      where: { idCategoriaEvidencia: id },
    });

    if (!categoriaExiste) {
      throw new NotFoundException(
        `Categoría de evidencia con ID ${id} no encontrada`,
      );
    }

    // Soft delete: marcar como inactiva
    return await this.prisma.categorias_evidencia.update({
      where: { idCategoriaEvidencia: id },
      data: {
        activo: false,
        fechaUltimaActualizacion: new Date(),
      },
    });
  }
}
