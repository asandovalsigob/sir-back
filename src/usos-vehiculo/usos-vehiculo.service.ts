import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateUsoVehiculoDto } from './dto/create-uso-vehiculo.dto';
import { UpdateUsoVehiculoDto } from './dto/update-uso-vehiculo.dto';
import { FiltrarUsosVehiculoDto } from './dto/filtrar-usos-vehiculo.dto';

@Injectable()
export class UsosVehiculoService {
  constructor(
    private readonly prisma: PrismaService,
    private codigoGenerator: CodigoGeneratorService,
  ) {}

  async create(createUsoVehiculoDto: CreateUsoVehiculoDto) {
    // Validar ID de usuario
    if (!createUsoVehiculoDto.idUsuarioCreacion || createUsoVehiculoDto.idUsuarioCreacion <= 0) {
      throw new BadRequestException('El ID de usuario de creación es requerido y debe ser válido');
    }

    // Generar código automáticamente
    const codigo = await this.codigoGenerator.generarCodigo('usos_vehiculo');

    // Validar que no exista un uso con el mismo nombre
    const existingUsoByNombre = await this.prisma.usos_vehiculo.findFirst({
      where: { nombre: createUsoVehiculoDto.nombre },
    });

    if (existingUsoByNombre) {
      throw new ConflictException(
        `Ya existe un uso de vehículo con el nombre: ${createUsoVehiculoDto.nombre}`,
      );
    }

    return this.prisma.usos_vehiculo.create({
      data: {
        ...createUsoVehiculoDto,
        codigo,
      },
    });
  }

  async findAll(filtros?: FiltrarUsosVehiculoDto) {
    const { page = 1, limit = 10, search, codigo, activo, requierePermisoEspecial } = filtros || {};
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

    if (requierePermisoEspecial !== undefined) {
      where.requierePermisoEspecial = requierePermisoEspecial;
    }

    const [usos, total] = await Promise.all([
      this.prisma.usos_vehiculo.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { codigo: 'asc' },
          { nombre: 'asc' },
        ],
      }),
      this.prisma.usos_vehiculo.count({ where }),
    ]);

    return {
      data: usos,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const uso = await this.prisma.usos_vehiculo.findUnique({
      where: { idUsoVehiculo: id },
      include: {
        vehiculos_infraccion_uso_normalizado: {
          select: {
            idVehiculoInfraccion: true,
            placaCapturada: true,
            usoVehiculoCapturado: true,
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

    if (!uso) {
      throw new NotFoundException(`Uso de vehículo con ID ${id} no encontrado`);
    }

    return uso;
  }

  async findByCodigo(codigo: string) {
    const uso = await this.prisma.usos_vehiculo.findUnique({
      where: { codigo },
    });

    if (!uso) {
      throw new NotFoundException(`Uso de vehículo con código ${codigo} no encontrado`);
    }

    return uso;
  }

  async update(id: number, updateUsoVehiculoDto: UpdateUsoVehiculoDto) {
    // Verificar que el uso existe
    const usoExistente = await this.prisma.usos_vehiculo.findUnique({
      where: { idUsoVehiculo: id },
    });

    if (!usoExistente) {
      throw new NotFoundException(`Uso de vehículo con ID ${id} no encontrado`);
    }

    // Validar que no exista otro uso con el mismo nombre
    if (updateUsoVehiculoDto.nombre && updateUsoVehiculoDto.nombre !== usoExistente.nombre) {
      const duplicateByNombre = await this.prisma.usos_vehiculo.findFirst({
        where: { 
          nombre: updateUsoVehiculoDto.nombre,
          idUsoVehiculo: { not: id },
        },
      });

      if (duplicateByNombre) {
        throw new ConflictException(
          `Ya existe otro uso de vehículo con el nombre: ${updateUsoVehiculoDto.nombre}`,
        );
      }
    }

    return this.prisma.usos_vehiculo.update({
      where: { idUsoVehiculo: id },
      data: {
        ...updateUsoVehiculoDto,
        fechaUltimaActualizacion: new Date(),
      },
    });
  }

  async remove(id: number) {
    // Verificar que el uso existe
    const usoExistente = await this.prisma.usos_vehiculo.findUnique({
      where: { idUsoVehiculo: id },
      include: {
        vehiculos_infraccion_uso_normalizado: true,
        vehiculos_oficiales: true,
      },
    });

    if (!usoExistente) {
      throw new NotFoundException(`Uso de vehículo con ID ${id} no encontrado`);
    }

    // Verificar si tiene vehículos asociados
    const totalVehiculos = 
      usoExistente.vehiculos_infraccion_uso_normalizado.length + 
      usoExistente.vehiculos_oficiales.length;

    if (totalVehiculos > 0) {
      throw new ConflictException(
        `No se puede eliminar el uso porque tiene ${totalVehiculos} vehículo(s) asociado(s). Considere desactivarlo en su lugar.`,
      );
    }

    return this.prisma.usos_vehiculo.delete({
      where: { idUsoVehiculo: id },
    });
  }

  async toggleActivo(id: number) {
    const uso = await this.prisma.usos_vehiculo.findUnique({
      where: { idUsoVehiculo: id },
    });

    if (!uso) {
      throw new NotFoundException(`Uso de vehículo con ID ${id} no encontrado`);
    }

    return this.prisma.usos_vehiculo.update({
      where: { idUsoVehiculo: id },
      data: { 
        activo: !uso.activo,
        fechaUltimaActualizacion: new Date(),
      },
    });
  }

  async getEstadisticas() {
    const [
      total,
      activos,
      inactivos,
      requierenPermiso,
      usosConMasVehiculos,
    ] = await Promise.all([
      this.prisma.usos_vehiculo.count(),
      this.prisma.usos_vehiculo.count({ where: { activo: true } }),
      this.prisma.usos_vehiculo.count({ where: { activo: false } }),
      this.prisma.usos_vehiculo.count({ where: { requierePermisoEspecial: true } }),
      this.prisma.usos_vehiculo.findMany({
        select: {
          idUsoVehiculo: true,
          codigo: true,
          nombre: true,
          requierePermisoEspecial: true,
          _count: {
            select: {
              vehiculos_infraccion_uso_normalizado: true,
              vehiculos_oficiales: true,
            },
          },
        },
        orderBy: {
          vehiculos_infraccion_uso_normalizado: {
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
      requierenPermiso,
      topUsosConMasVehiculos: usosConMasVehiculos.map(uso => ({
        idUsoVehiculo: uso.idUsoVehiculo,
        codigo: uso.codigo,
        nombre: uso.nombre,
        requierePermisoEspecial: uso.requierePermisoEspecial,
        totalVehiculosInfraccion: uso._count.vehiculos_infraccion_uso_normalizado,
        totalVehiculosOficiales: uso._count.vehiculos_oficiales,
        totalVehiculos: uso._count.vehiculos_infraccion_uso_normalizado + uso._count.vehiculos_oficiales,
      })),
    };
  }
}
