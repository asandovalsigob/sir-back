import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateEstadoDto } from './dto/create-estado.dto';
import { UpdateEstadoDto } from './dto/update-estado.dto';
import { FiltrarEstadosDto } from './dto/filtrar-estados.dto';

@Injectable()
export class EstadosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createEstadoDto: CreateEstadoDto) {
    // Validar que no exista un estado con el mismo nombre
    const existingEstadoByNombre = await this.prisma.estados.findUnique({
      where: { nombreEstado: createEstadoDto.nombreEstado },
    });

    if (existingEstadoByNombre) {
      throw new ConflictException(
        `Ya existe un estado con el nombre: ${createEstadoDto.nombreEstado}`,
      );
    }

    // Validar que no exista un estado con la misma clave
    const existingEstadoByClave = await this.prisma.estados.findUnique({
      where: { claveEstado: createEstadoDto.claveEstado },
    });

    if (existingEstadoByClave) {
      throw new ConflictException(
        `Ya existe un estado con la clave: ${createEstadoDto.claveEstado}`,
      );
    }

    return this.prisma.estados.create({
      data: createEstadoDto,
    });
  }

  async findAll(filtros?: FiltrarEstadosDto) {
    const { page = 1, limit = 10, search, claveEstado, activo } = filtros || {};
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { nombreEstado: { contains: search, mode: 'insensitive' } },
        { claveEstado: { contains: search, mode: 'insensitive' } },
        { abreviatura: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (claveEstado) {
      where.claveEstado = claveEstado;
    }

    if (activo !== undefined) {
      where.activo = activo;
    }

    const [estados, total] = await Promise.all([
      this.prisma.estados.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { claveEstado: 'asc' },
          { nombreEstado: 'asc' },
        ],
      }),
      this.prisma.estados.count({ where }),
    ]);

    return {
      data: estados,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const estado = await this.prisma.estados.findUnique({
      where: { idEstado: id },
      include: {
        vehiculos_infraccion_expedicion: {
          select: {
            idVehiculoInfraccion: true,
            placaCapturada: true,
            lugarExpedicion: true,
          },
          take: 10,
          orderBy: { fechaRegistro: 'desc' },
        },
      },
    });

    if (!estado) {
      throw new NotFoundException(`Estado con ID ${id} no encontrado`);
    }

    return estado;
  }

  async findByClave(clave: string) {
    const estado = await this.prisma.estados.findUnique({
      where: { claveEstado: clave },
    });

    if (!estado) {
      throw new NotFoundException(`Estado con clave ${clave} no encontrado`);
    }

    return estado;
  }

  async update(id: number, updateEstadoDto: UpdateEstadoDto) {
    // Verificar que el estado existe
    const estadoExistente = await this.prisma.estados.findUnique({
      where: { idEstado: id },
    });

    if (!estadoExistente) {
      throw new NotFoundException(`Estado con ID ${id} no encontrado`);
    }

    // Validar que no exista otro estado con el mismo nombre
    if (updateEstadoDto.nombreEstado && updateEstadoDto.nombreEstado !== estadoExistente.nombreEstado) {
      const duplicateByNombre = await this.prisma.estados.findUnique({
        where: { nombreEstado: updateEstadoDto.nombreEstado },
      });

      if (duplicateByNombre) {
        throw new ConflictException(
          `Ya existe otro estado con el nombre: ${updateEstadoDto.nombreEstado}`,
        );
      }
    }

    // Validar que no exista otro estado con la misma clave
    if (updateEstadoDto.claveEstado && updateEstadoDto.claveEstado !== estadoExistente.claveEstado) {
      const duplicateByClave = await this.prisma.estados.findUnique({
        where: { claveEstado: updateEstadoDto.claveEstado },
      });

      if (duplicateByClave) {
        throw new ConflictException(
          `Ya existe otro estado con la clave: ${updateEstadoDto.claveEstado}`,
        );
      }
    }

    return this.prisma.estados.update({
      where: { idEstado: id },
      data: updateEstadoDto,
    });
  }

  async remove(id: number) {
    // Verificar que el estado existe
    const estadoExistente = await this.prisma.estados.findUnique({
      where: { idEstado: id },
      include: {
        vehiculos_infraccion_expedicion: true,
      },
    });

    if (!estadoExistente) {
      throw new NotFoundException(`Estado con ID ${id} no encontrado`);
    }

    // Verificar si tiene vehículos asociados
    if (estadoExistente.vehiculos_infraccion_expedicion.length > 0) {
      throw new ConflictException(
        `No se puede eliminar el estado porque tiene ${estadoExistente.vehiculos_infraccion_expedicion.length} vehículo(s) asociado(s). Considere desactivarlo en su lugar.`,
      );
    }

    return this.prisma.estados.delete({
      where: { idEstado: id },
    });
  }

  async toggleActivo(id: number) {
    const estado = await this.prisma.estados.findUnique({
      where: { idEstado: id },
    });

    if (!estado) {
      throw new NotFoundException(`Estado con ID ${id} no encontrado`);
    }

    return this.prisma.estados.update({
      where: { idEstado: id },
      data: { activo: !estado.activo },
    });
  }

  async getEstadisticas() {
    const [
      total,
      activos,
      inactivos,
      vehiculosPorEstado,
    ] = await Promise.all([
      this.prisma.estados.count(),
      this.prisma.estados.count({ where: { activo: true } }),
      this.prisma.estados.count({ where: { activo: false } }),
      this.prisma.estados.findMany({
        select: {
          idEstado: true,
          nombreEstado: true,
          claveEstado: true,
          _count: {
            select: {
              vehiculos_infraccion_expedicion: true,
            },
          },
        },
        orderBy: {
          vehiculos_infraccion_expedicion: {
            _count: 'desc',
          },
        },
        take: 10,
      }),
    ]);

    return {
      total,
      activos,
      inactivos,
      topEstadosConMasVehiculos: vehiculosPorEstado.map(estado => ({
        idEstado: estado.idEstado,
        nombreEstado: estado.nombreEstado,
        claveEstado: estado.claveEstado,
        totalVehiculos: estado._count.vehiculos_infraccion_expedicion,
      })),
    };
  }
}
