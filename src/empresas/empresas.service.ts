import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';

@Injectable()
export class EmpresasService {
  constructor(
    private prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(createEmpresaDto: CreateEmpresaDto) {
    const codigo = await this.codigoGenerator.generarCodigo('empresas');

    // Crear la empresa con el código autogenerado
    const empresa = await this.prisma.empresas.create({
      data: {
        codigo,
        nombre: createEmpresaDto.nombre,
        tipo: createEmpresaDto.tipo,
        configuracion: createEmpresaDto.configuracion || {},
        activa: createEmpresaDto.activa ?? true,
      },
    });

    return empresa;
  }

  async findAll() {
    return this.prisma.empresas.findMany({
      orderBy: { fecha_creacion: 'desc' },
      include: {
        empresa_subscripciones: {
          where: { activa: true },
          include: {
            planes: true,
          },
        },
      },
    });
  }

  async findOne(id: number) {
    const empresa = await this.prisma.empresas.findUnique({
      where: { id_empresa: id },
      include: {
        empresa_subscripciones: {
          include: {
            planes: true,
          },
        },
      },
    });

    if (!empresa) {
      throw new NotFoundException('Empresa no encontrada');
    }

    return empresa;
  }

  async update(id: number, updateEmpresaDto: UpdateEmpresaDto) {
    // Verificar que la empresa existe
    const empresaExistente = await this.prisma.empresas.findUnique({
      where: { id_empresa: id },
    });

    if (!empresaExistente) {
      throw new NotFoundException('Empresa no encontrada');
    }

    const empresa = await this.prisma.empresas.update({
      where: { id_empresa: id },
      data: {
        ...(updateEmpresaDto.nombre && { nombre: updateEmpresaDto.nombre }),
        ...(updateEmpresaDto.tipo && { tipo: updateEmpresaDto.tipo }),
        ...(updateEmpresaDto.configuracion !== undefined && { configuracion: updateEmpresaDto.configuracion }),
        ...(updateEmpresaDto.activa !== undefined && { activa: updateEmpresaDto.activa }),
      },
    });

    return empresa;
  }

  async remove(id: number) {
    const empresa = await this.prisma.empresas.findUnique({
      where: { id_empresa: id },
    });

    if (!empresa) {
      throw new NotFoundException('Empresa no encontrada');
    }

    // Realizar soft delete marcando como inactiva
    const empresaEliminada = await this.prisma.empresas.update({
      where: { id_empresa: id },
      data: { activa: false },
    });

    return {
      message: 'Empresa eliminada correctamente',
      empresa: empresaEliminada,
    };
  }

  async findActiveEmpresas() {
    return this.prisma.empresas.findMany({
      where: { activa: true },
      orderBy: { nombre: 'asc' },
    });
  }
}
