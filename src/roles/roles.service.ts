import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateRolDto } from './dto/create-rol.dto';
import { UpdateRolDto } from './dto/update-rol.dto';
import { ActualizarJerarquiaDto, FiltrarRolesDto } from './dto/jerarquia-rol.dto';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async create(createRolDto: CreateRolDto) {
    // Verificar que el código no exista
    const existingRol = await this.prisma.roles.findUnique({
      where: { codigo: createRolDto.codigo },
    });

    if (existingRol) {
      throw new ConflictException('Ya existe un rol con este código');
    }

    // Validar conflictos de estructura organizacional
    await this.validarEstructuraOrganizacional(createRolDto);

    // Si es rol principal, verificar que no haya conflictos en el departamento
    if (createRolDto.es_rol_principal && createRolDto.departamento) {
      const rolPrincipalExistente = await this.prisma.roles.findFirst({
        where: {
          departamento: createRolDto.departamento,
          es_rol_principal: true,
          activo: true,
        },
      });

      if (rolPrincipalExistente) {
        throw new ConflictException(
          `Ya existe un rol principal para el departamento ${createRolDto.departamento}`
        );
      }
    }

    // Crear el rol (Prisma generará automáticamente el UUID para id_rol)
    const rol = await this.prisma.roles.create({
      data: {
        codigo: createRolDto.codigo,
        nombre: createRolDto.nombre,
        descripcion: createRolDto.descripcion,
        categoria: createRolDto.categoria,
        nivel: createRolDto.nivel,
        departamento: createRolDto.departamento,
        prioridad_orden: createRolDto.prioridad_orden ?? 1,
        es_rol_principal: createRolDto.es_rol_principal ?? false,
        puede_ser_por_defecto: createRolDto.puede_ser_por_defecto ?? true,
        requiere_aprobacion: createRolDto.requiere_aprobacion ?? false,
        limites_generales: createRolDto.limites_generales || {},
        activo: createRolDto.activo ?? true,
      },
    });

    return rol;
  }

  async findAll(filtros?: FiltrarRolesDto) {
    const where: any = {};

    if (filtros) {
      if (filtros.categoria) where.categoria = filtros.categoria;
      if (filtros.departamento) where.departamento = filtros.departamento;
      if (filtros.nivel) where.nivel = filtros.nivel;
      if (filtros.activo !== undefined) where.activo = filtros.activo;
      if (filtros.es_rol_principal !== undefined) where.es_rol_principal = filtros.es_rol_principal;
      if (filtros.puede_ser_por_defecto !== undefined) where.puede_ser_por_defecto = filtros.puede_ser_por_defecto;
    }

    return this.prisma.roles.findMany({
      where,
      orderBy: [
        { prioridad_orden: 'asc' },
        { departamento: 'asc' },
        { nombre: 'asc' }
      ],
      include: {
        _count: {
          select: {
            usuario_roles: true,
            permisos: true,
          },
        },
      },
    });
  }

  async findOne(id: number) {
    const rol = await this.prisma.roles.findUnique({
      where: { id_rol: id },
      include: {
        usuario_roles: {
          where: { activo: true },
          include: {
            usuarios: {
              select: {
                id_usuario: true,
                nombre_usuario: true,
                nombre: true,
                apellido_paterno: true,
                apellido_materno: true,
                email: true,
                departamento: true,
                puesto: true,
              },
            },
          },
        },
        permisos: {
          where: { activo: true },
          include: {
            modulo_acciones: {
              include: {
                modulos: true,
              },
            },
          },
        },
        _count: {
          select: {
            usuario_roles: true,
            permisos: true,
          },
        },
      },
    });

    if (!rol) {
      throw new NotFoundException('Rol no encontrado');
    }

    return rol;
  }

  async update(id: number, updateRolDto: UpdateRolDto) {
    // Verificar que el rol existe
    const rolExistente = await this.prisma.roles.findUnique({
      where: { id_rol: id },
    });

    if (!rolExistente) {
      throw new NotFoundException('Rol no encontrado');
    }

    // Si se actualiza el código, verificar que no exista otro con el mismo código
    if (updateRolDto.codigo && updateRolDto.codigo !== rolExistente.codigo) {
      const rolConCodigo = await this.prisma.roles.findUnique({
        where: { codigo: updateRolDto.codigo },
      });

      if (rolConCodigo) {
        throw new ConflictException('Ya existe un rol con este código');
      }
    }

    // Validar conflictos de estructura organizacional si se están actualizando campos relevantes
    if (updateRolDto.categoria || updateRolDto.departamento || updateRolDto.nivel || updateRolDto.es_rol_principal) {
      const datosCompletos = { ...rolExistente, ...updateRolDto };
      await this.validarEstructuraOrganizacional(datosCompletos, id);
    }

    // Si se marca como rol principal, verificar conflictos
    if (updateRolDto.es_rol_principal && updateRolDto.departamento) {
      const rolPrincipalExistente = await this.prisma.roles.findFirst({
        where: {
          departamento: updateRolDto.departamento,
          es_rol_principal: true,
          activo: true,
          id_rol: { not: id },
        },
      });

      if (rolPrincipalExistente) {
        throw new ConflictException(
          `Ya existe un rol principal para el departamento ${updateRolDto.departamento}`
        );
      }
    }

    const rol = await this.prisma.roles.update({
      where: { id_rol: id },
      data: {
        ...(updateRolDto.codigo && { codigo: updateRolDto.codigo }),
        ...(updateRolDto.nombre && { nombre: updateRolDto.nombre }),
        ...(updateRolDto.descripcion !== undefined && { descripcion: updateRolDto.descripcion }),
        ...(updateRolDto.categoria !== undefined && { categoria: updateRolDto.categoria }),
        ...(updateRolDto.nivel !== undefined && { nivel: updateRolDto.nivel }),
        ...(updateRolDto.departamento !== undefined && { departamento: updateRolDto.departamento }),
        ...(updateRolDto.prioridad_orden !== undefined && { prioridad_orden: updateRolDto.prioridad_orden }),
        ...(updateRolDto.es_rol_principal !== undefined && { es_rol_principal: updateRolDto.es_rol_principal }),
        ...(updateRolDto.puede_ser_por_defecto !== undefined && { puede_ser_por_defecto: updateRolDto.puede_ser_por_defecto }),
        ...(updateRolDto.requiere_aprobacion !== undefined && { requiere_aprobacion: updateRolDto.requiere_aprobacion }),
        ...(updateRolDto.limites_generales !== undefined && { limites_generales: updateRolDto.limites_generales }),
        ...(updateRolDto.activo !== undefined && { activo: updateRolDto.activo }),
      },
    });

    return rol;
  }

  async remove(id: number) {
    const rol = await this.prisma.roles.findUnique({
      where: { id_rol: id },
      include: {
        _count: {
          select: {
            usuario_roles: { where: { activo: true } },
          },
        },
      },
    });

    if (!rol) {
      throw new NotFoundException('Rol no encontrado');
    }

    // Verificar si el rol está siendo usado por usuarios activos
    if (rol._count.usuario_roles > 0) {
      throw new ConflictException(
        'No se puede eliminar el rol porque está asignado a usuarios activos'
      );
    }

    // Realizar soft delete
    const rolEliminado = await this.prisma.roles.update({
      where: { id_rol: id },
      data: { activo: false },
    });

    return {
      message: 'Rol eliminado correctamente',
      rol: rolEliminado,
    };
  }

  async actualizarJerarquia(actualizarJerarquiaDto: ActualizarJerarquiaDto) {
    const { roles } = actualizarJerarquiaDto;

    // Validar que todos los roles existen
    const rolesIds = roles.map(r => r.id_rol);
    const rolesExistentes = await this.prisma.roles.findMany({
      where: { id_rol: { in: rolesIds }, activo: true },
    });

    if (rolesExistentes.length !== roles.length) {
      throw new BadRequestException('Uno o más roles no existen o están inactivos');
    }

    // Validar que no haya prioridades duplicadas
    const prioridades = roles.map(r => r.prioridad_orden);
    const prioridadesUnicas = new Set(prioridades);
    if (prioridades.length !== prioridadesUnicas.size) {
      throw new BadRequestException('No puede haber prioridades duplicadas');
    }

    // Actualizar en transacción
    const transacciones = roles.map(({ id_rol, prioridad_orden }) =>
      this.prisma.roles.update({
        where: { id_rol },
        data: { prioridad_orden },
      })
    );

    const rolesActualizados = await this.prisma.$transaction(transacciones);

    return {
      message: 'Jerarquía de roles actualizada correctamente',
      roles: rolesActualizados,
    };
  }

  async obtenerCategorias() {
    const categorias = await this.prisma.roles.findMany({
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

  async obtenerDepartamentos() {
    const departamentos = await this.prisma.roles.findMany({
      where: { 
        activo: true,
        departamento: { not: null }
      },
      select: { departamento: true },
      distinct: ['departamento'],
      orderBy: { departamento: 'asc' },
    });

    return departamentos.map(d => d.departamento).filter(Boolean);
  }

  async obtenerNiveles() {
    const niveles = await this.prisma.roles.findMany({
      where: { 
        activo: true,
        nivel: { not: null }
      },
      select: { nivel: true },
      distinct: ['nivel'],
      orderBy: { nivel: 'asc' },
    });

    return niveles.map(n => n.nivel).filter(Boolean);
  }

  async obtenerJerarquia(departamento?: string) {
    const where: any = { activo: true };
    if (departamento) {
      where.departamento = departamento;
    }

    return this.prisma.roles.findMany({
      where,
      orderBy: { prioridad_orden: 'asc' },
      select: {
        id_rol: true,
        codigo: true,
        nombre: true,
        departamento: true,
        categoria: true,
        nivel: true,
        prioridad_orden: true,
        es_rol_principal: true,
        _count: {
          select: {
            usuario_roles: { where: { activo: true } },
          },
        },
      },
    });
  }

  private async validarEstructuraOrganizacional(datos: any, excluirId?: number) {
    // Validar que el nivel sea coherente con la categoría
    if (datos.categoria && datos.nivel) {
      const combinacionesValidas = {
        'Directivo': ['Alto', 'Medio'],
        'Operativo': ['Medio', 'Bajo'],
        'Administrativo': ['Alto', 'Medio', 'Bajo'],
        'Técnico': ['Medio', 'Bajo'],
      };

      const nivelesPermitidos = combinacionesValidas[datos.categoria];
      if (nivelesPermitidos && !nivelesPermitidos.includes(datos.nivel)) {
        throw new BadRequestException(
          `El nivel ${datos.nivel} no es válido para la categoría ${datos.categoria}`
        );
      }
    }

    // Validar coherencia de prioridad con nivel
    if (datos.nivel && datos.prioridad_orden) {
      const rangosNivel = {
        'Alto': { min: 1, max: 10 },
        'Medio': { min: 11, max: 50 },
        'Bajo': { min: 51, max: 100 },
      };

      const rango = rangosNivel[datos.nivel];
      if (rango && (datos.prioridad_orden < rango.min || datos.prioridad_orden > rango.max)) {
        throw new BadRequestException(
          `La prioridad ${datos.prioridad_orden} no es válida para el nivel ${datos.nivel}. Rango válido: ${rango.min}-${rango.max}`
        );
      }
    }
  }

  async findActiveRoles() {
    return this.prisma.roles.findMany({
      where: { activo: true },
      orderBy: [
        { prioridad_orden: 'asc' },
        { nombre: 'asc' }
      ],
    });
  }

  async obtenerEstadisticas() {
    const total = await this.prisma.roles.count();
    const activos = await this.prisma.roles.count({ where: { activo: true } });
    const inactivos = total - activos;

    const porCategoria = await this.prisma.roles.groupBy({
      by: ['categoria'],
      where: { activo: true },
      _count: true,
    });

    const porDepartamento = await this.prisma.roles.groupBy({
      by: ['departamento'],
      where: { activo: true },
      _count: true,
    });

    const rolesPrincipales = await this.prisma.roles.count({
      where: { es_rol_principal: true, activo: true }
    });

    return {
      total,
      activos,
      inactivos,
      rolesPrincipales,
      distribucionPorCategoria: porCategoria,
      distribucionPorDepartamento: porDepartamento,
    };
  }
}
