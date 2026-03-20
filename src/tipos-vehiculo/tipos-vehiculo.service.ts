import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateTipoVehiculoDto } from './dto/create-tipo-vehiculo.dto';
import { UpdateTipoVehiculoDto } from './dto/update-tipo-vehiculo.dto';
import { FiltrarTiposVehiculoDto } from './dto/filtrar-tipos-vehiculo.dto';

@Injectable()
export class TiposVehiculoService {
  constructor(
    private readonly prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(createTipoVehiculoDto: CreateTipoVehiculoDto) {
    // Validar ID de usuario
    if (!createTipoVehiculoDto.idUsuarioCreacion || createTipoVehiculoDto.idUsuarioCreacion <= 0) {
      throw new BadRequestException('El ID de usuario de creación es requerido y debe ser válido');
    }

    // Generar código automáticamente
    const codigo = await this.codigoGenerator.generarCodigo('tipos_vehiculo');

    // Validar que no exista un tipo con el mismo nombre
    const existingTipoByNombre = await this.prisma.tipos_vehiculo.findFirst({
      where: { nombre: createTipoVehiculoDto.nombre },
    });

    if (existingTipoByNombre) {
      throw new ConflictException(
        `Ya existe un tipo de vehículo con el nombre: ${createTipoVehiculoDto.nombre}`,
      );
    }

    return this.prisma.tipos_vehiculo.create({
      data: {
        ...createTipoVehiculoDto,
        codigo,
      },
    });
  }

  async findAll(filtros?: FiltrarTiposVehiculoDto) {
    const { page = 1, limit = 10, search, codigo, activo, requiereLicenciaEspecial } = filtros || {};
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { codigo: { contains: search, mode: 'insensitive' } },
        { nombre: { contains: search, mode: 'insensitive' } },
        { descripcion: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (codigo) {
      where.codigo = codigo;
    }

    if (activo !== undefined) {
      where.activo = activo;
    }

    if (requiereLicenciaEspecial !== undefined) {
      where.requiereLicenciaEspecial = requiereLicenciaEspecial;
    }

    const [tipos, total] = await Promise.all([
      this.prisma.tipos_vehiculo.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { codigo: 'asc' },
          { nombre: 'asc' },
        ],
      }),
      this.prisma.tipos_vehiculo.count({ where }),
    ]);

    return {
      data: tipos,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const tipo = await this.prisma.tipos_vehiculo.findUnique({
      where: { idTipoVehiculo: id },
      include: {
        vehiculos_infraccion_normalizado: {
          select: {
            idVehiculoInfraccion: true,
            placaCapturada: true,
            tipoVehiculoCapturado: true,
          },
          take: 10,
          orderBy: { fechaRegistro: 'desc' },
        },
        vehiculos_oficiales: {
          select: {
            idVehiculoOficial: true,
            placaVehiculo: true,
          },
          take: 10,
          orderBy: { fechaRegistro: 'desc' },
        },
      },
    });

    if (!tipo) {
      throw new NotFoundException(`Tipo de vehículo con ID ${id} no encontrado`);
    }

    return tipo;
  }

  async findByCodigo(codigo: string) {
    const tipo = await this.prisma.tipos_vehiculo.findUnique({
      where: { codigo },
    });

    if (!tipo) {
      throw new NotFoundException(`Tipo de vehículo con código ${codigo} no encontrado`);
    }

    return tipo;
  }

  async update(id: number, updateTipoVehiculoDto: UpdateTipoVehiculoDto) {
    // Verificar que el tipo existe
    const tipoExistente = await this.prisma.tipos_vehiculo.findUnique({
      where: { idTipoVehiculo: id },
    });

    if (!tipoExistente) {
      throw new NotFoundException(`Tipo de vehículo con ID ${id} no encontrado`);
    }

    // Validar que no exista otro tipo con el mismo nombre
    if (updateTipoVehiculoDto.nombre && updateTipoVehiculoDto.nombre !== tipoExistente.nombre) {
      const duplicateByNombre = await this.prisma.tipos_vehiculo.findFirst({
        where: { 
          nombre: updateTipoVehiculoDto.nombre,
          idTipoVehiculo: { not: id },
        },
      });

      if (duplicateByNombre) {
        throw new ConflictException(
          `Ya existe otro tipo de vehículo con el nombre: ${updateTipoVehiculoDto.nombre}`,
        );
      }
    }

    return this.prisma.tipos_vehiculo.update({
      where: { idTipoVehiculo: id },
      data: {
        ...updateTipoVehiculoDto,
        fechaUltimaActualizacion: new Date(),
      },
    });
  }

  async remove(id: number) {
    // Verificar que el tipo existe
    const tipoExistente = await this.prisma.tipos_vehiculo.findUnique({
      where: { idTipoVehiculo: id },
      include: {
        vehiculos_infraccion_normalizado: true,
        vehiculos_oficiales: true,
      },
    });

    if (!tipoExistente) {
      throw new NotFoundException(`Tipo de vehículo con ID ${id} no encontrado`);
    }

    // Verificar si tiene vehículos asociados
    const totalVehiculos = 
      tipoExistente.vehiculos_infraccion_normalizado.length + 
      tipoExistente.vehiculos_oficiales.length;

    if (totalVehiculos > 0) {
      throw new ConflictException(
        `No se puede eliminar el tipo porque tiene ${totalVehiculos} vehículo(s) asociado(s). Considere desactivarlo en su lugar.`,
      );
    }

    return this.prisma.tipos_vehiculo.delete({
      where: { idTipoVehiculo: id },
    });
  }

  async toggleActivo(id: number) {
    const tipo = await this.prisma.tipos_vehiculo.findUnique({
      where: { idTipoVehiculo: id },
    });

    if (!tipo) {
      throw new NotFoundException(`Tipo de vehículo con ID ${id} no encontrado`);
    }

    return this.prisma.tipos_vehiculo.update({
      where: { idTipoVehiculo: id },
      data: { 
        activo: !tipo.activo,
        fechaUltimaActualizacion: new Date(),
      },
    });
  }

  async getEstadisticas() {
    const [
      total,
      activos,
      inactivos,
      requierenLicencia,
      tiposConMasVehiculos,
    ] = await Promise.all([
      this.prisma.tipos_vehiculo.count(),
      this.prisma.tipos_vehiculo.count({ where: { activo: true } }),
      this.prisma.tipos_vehiculo.count({ where: { activo: false } }),
      this.prisma.tipos_vehiculo.count({ where: { requiereLicenciaEspecial: true } }),
      this.prisma.tipos_vehiculo.findMany({
        select: {
          idTipoVehiculo: true,
          codigo: true,
          nombre: true,
          requiereLicenciaEspecial: true,
          _count: {
            select: {
              vehiculos_infraccion_normalizado: true,
              vehiculos_oficiales: true,
            },
          },
        },
        orderBy: {
          vehiculos_infraccion_normalizado: {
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
      requierenLicencia,
      topTiposConMasVehiculos: tiposConMasVehiculos.map(tipo => ({
        idTipoVehiculo: tipo.idTipoVehiculo,
        codigo: tipo.codigo,
        nombre: tipo.nombre,
        requiereLicenciaEspecial: tipo.requiereLicenciaEspecial,
        totalVehiculosInfraccion: tipo._count.vehiculos_infraccion_normalizado,
        totalVehiculosOficiales: tipo._count.vehiculos_oficiales,
        totalVehiculos: tipo._count.vehiculos_infraccion_normalizado + tipo._count.vehiculos_oficiales,
      })),
    };
  }
}
