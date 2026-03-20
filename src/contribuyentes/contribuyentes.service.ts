import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateContribuyenteDto } from './dto/create-contribuyente.dto';
import { UpdateContribuyenteDto } from './dto/update-contribuyente.dto';
import { FiltrarContribuyentesDto } from './dto/filtrar-contribuyentes.dto';

@Injectable()
export class ContribuyentesService {
  constructor(private prisma: PrismaService) {}

  
  async create(createContribuyenteDto: CreateContribuyenteDto) {
    try {
      // Validaciones específicas según el tipo de persona
      if (createContribuyenteDto.tipoPersona === 'fisica') {
        if (!createContribuyenteDto.nombre || !createContribuyenteDto.apellidoPaterno) {
          throw new BadRequestException('Para persona física son requeridos nombre y apellido paterno');
        }
      } else if (createContribuyenteDto.tipoPersona === 'moral') {
        if (!createContribuyenteDto.razonSocial) {
          throw new BadRequestException('Para persona moral es requerida la razón social');
        }
      }
      
      // Verificar que no exista un contribuyente con el mismo RFC o CURP
      if (createContribuyenteDto.rfc) {
        const existingByRfc = await this.prisma.contribuyentes.findFirst({
          where: { rfc: createContribuyenteDto.rfc },
        });
        if (existingByRfc) {
          throw new ConflictException(`Ya existe un contribuyente con el RFC ${createContribuyenteDto.rfc}`);
        }
      }

      if (createContribuyenteDto.curp) {
        const existingByCurp = await this.prisma.contribuyentes.findFirst({
          where: { curp: createContribuyenteDto.curp },
        });
        if (existingByCurp) {
          throw new ConflictException(`Ya existe un contribuyente con el CURP ${createContribuyenteDto.curp}`);
        }
      }

      if (createContribuyenteDto.cuentaMX) {
        const existingByCuenta = await this.prisma.contribuyentes.findFirst({
          where: { cuentaMX: createContribuyenteDto.cuentaMX },
        });
        if (existingByCuenta) {
          throw new ConflictException(`Ya existe un contribuyente con la cuenta MX ${createContribuyenteDto.cuentaMX}`);
        }
      }
      
      const contribuyente = await this.prisma.contribuyentes.create({
        data: {
          cuentaMX: createContribuyenteDto.cuentaMX,
          tokenLlaveMexico: createContribuyenteDto.tokenLlaveMexico,
          tipoPersona: createContribuyenteDto.tipoPersona,
          nombre: createContribuyenteDto.nombre,
          apellidoPaterno: createContribuyenteDto.apellidoPaterno,
          apellidoMaterno: createContribuyenteDto.apellidoMaterno,
          razonSocial: createContribuyenteDto.razonSocial,
          fechaNacimiento: createContribuyenteDto.fechaNacimiento ? new Date(createContribuyenteDto.fechaNacimiento) : null,
          genero: createContribuyenteDto.genero,
          curp: createContribuyenteDto.curp,
          rfc: createContribuyenteDto.rfc,
          activo: createContribuyenteDto.activo ?? true,
          idUsuarioCreacion: createContribuyenteDto.idUsuarioCreacion || 1,
          idUsuarioActualizacion: createContribuyenteDto.idUsuarioCreacion,
          idUsuarioUltimaActualizacion: createContribuyenteDto.idUsuarioCreacion,
        },
        include: {
          contactos_contribuyentes: true,
          direcciones_contribuyentes: true,
          datos_fiscales_contribuyentes: true,
        },
      });

      return contribuyente;
    } catch (error) {
      if (error instanceof ConflictException || error instanceof BadRequestException) {
        throw error;
      }
      throw new Error(`Error al crear el contribuyente: ${error.message}`);
    }
  }

  async findAll(filtros?: FiltrarContribuyentesDto) {
    try {
      const where: any = {};
      let page = 1;
      let pageSize = 20;
      
      if (filtros) {
        if (filtros.nombre) {
          where.OR = [
            { nombre: { contains: filtros.nombre, mode: 'insensitive' } },
            { apellidoPaterno: { contains: filtros.nombre, mode: 'insensitive' } },
            { apellidoMaterno: { contains: filtros.nombre, mode: 'insensitive' } },
            { razonSocial: { contains: filtros.nombre, mode: 'insensitive' } },
          ];
        }
        if (filtros.rfc) {
          where.rfc = { contains: filtros.rfc, mode: 'insensitive' };
        }
        if (filtros.curp) {
          where.curp = { contains: filtros.curp, mode: 'insensitive' };
        }
        if (filtros.razonSocial) {
          where.razonSocial = { contains: filtros.razonSocial, mode: 'insensitive' };
        }
        if (filtros.page && filtros.page > 0) {
          page = filtros.page;
        }
        if (filtros.pageSize && filtros.pageSize > 0) {
          pageSize = filtros.pageSize;
        }
      }

      const skip = (page - 1) * pageSize;
      const take = pageSize;

      const [contribuyentes, total] = await Promise.all([
        this.prisma.contribuyentes.findMany({
          where,
          orderBy: [
            { apellidoPaterno: 'asc' },
            { apellidoMaterno: 'asc' },
            { nombre: 'asc' },
            { razonSocial: 'asc' },
          ],
          include: {
            contactos_contribuyentes: {
              where: { esPrincipal: true },
            },
            direcciones_contribuyentes: {
              where: { esPrincipal: true },
            },
            _count: {
              select: {
                adeudos: true,
                infracciones: true,
                vehiculos_oficiales: true,
              },
            },
          },
          skip,
          take,
        }),
        this.prisma.contribuyentes.count({ where })
      ]);

      return {
        data: contribuyentes,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize)
      };
    } catch (error) {
      throw new Error(`Error al obtener los contribuyentes: ${error.message}`);
    }
  }

  async findActive() {
    try {
      return await this.prisma.contribuyentes.findMany({
        where: { activo: true },
        orderBy: [
          { apellidoPaterno: 'asc' },
          { apellidoMaterno: 'asc' },
          { nombre: 'asc' },
          { razonSocial: 'asc' },
        ],
        include: {
          contactos_contribuyentes: {
            where: { esPrincipal: true },
          },
          direcciones_contribuyentes: {
            where: { esPrincipal: true },
          },
          _count: {
            select: {
              adeudos: true,
              infracciones: true,
              vehiculos_oficiales: true,
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error al obtener los contribuyentes activos: ${error.message}`);
    }
  }
  
  async findOne(id: number) {
    try {
      const contribuyente = await this.prisma.contribuyentes.findUnique({
        where: { idContribuyente: id },
        include: {
          contactos_contribuyentes: {
            orderBy: [
              { esPrincipal: 'desc' },
              { tipoContacto: 'asc' },
            ],
          },
          direcciones_contribuyentes: {
            orderBy: [
              { esPrincipal: 'desc' },
              { tipoDireccion: 'asc' },
            ],
          },
          datos_fiscales_contribuyentes: true,
          vehiculos_oficiales: {
            where: { activo: true },
            orderBy: { placaVehiculo: 'asc' },
          },
          adeudos: {
            where: { 
              estados_adeudo: { 
                codigo: { not: 'PAGADO' } 
              } 
            },
            include: {
              tipos_adeudo: {
                select: { codigo: true, nombre: true },
              },
              estados_adeudo: {
                select: { codigo: true, nombre: true },
              },
            },
            orderBy: { fechaGeneracion: 'desc' },
            take: 10,
          },
          infracciones: {
            include: {
              tipos_infraccion: {
                select: { codigo: true, nombre: true },
              },
              estados_adeudo: {
                select: { codigo: true, nombre: true },
              },
            },
            orderBy: { fechaHora: 'desc' },
            take: 10,
          },
          _count: {
            select: {
              adeudos: true,
              infracciones: true,
              vehiculos_oficiales: true,
              pagos: true,
            },
          },
        },
      });
      
      if (!contribuyente) {
        throw new NotFoundException(`Contribuyente con ID ${id} no encontrado`);
      }
      
      return contribuyente;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Error al obtener el contribuyente: ${error.message}`);
    }
  }
  
  async update(id: number, updateContribuyenteDto: UpdateContribuyenteDto) {
    try {
      // Verificar que el contribuyente existe
      const existingContribuyente = await this.prisma.contribuyentes.findUnique({
        where: { idContribuyente: id },
      });
      
      if (!existingContribuyente) {
        throw new NotFoundException(`Contribuyente con ID ${id} no encontrado`);
      }
      
      // Verificar unicidad de RFC, CURP y cuentaMX si se están actualizando
      if (updateContribuyenteDto.rfc && updateContribuyenteDto.rfc !== existingContribuyente.rfc) {
        const existingByRfc = await this.prisma.contribuyentes.findFirst({
          where: { 
            rfc: updateContribuyenteDto.rfc,
            idContribuyente: { not: id },
          },
        });
        if (existingByRfc) {
          throw new ConflictException(`Ya existe otro contribuyente con el RFC ${updateContribuyenteDto.rfc}`);
        }
      }

      if (updateContribuyenteDto.curp && updateContribuyenteDto.curp !== existingContribuyente.curp) {
        const existingByCurp = await this.prisma.contribuyentes.findFirst({
          where: { 
            curp: updateContribuyenteDto.curp,
            idContribuyente: { not: id },
          },
        });
        if (existingByCurp) {
          throw new ConflictException(`Ya existe otro contribuyente con el CURP ${updateContribuyenteDto.curp}`);
        }
      }
      
      if (updateContribuyenteDto.cuentaMX && updateContribuyenteDto.cuentaMX !== existingContribuyente.cuentaMX) {
        const existingByCuenta = await this.prisma.contribuyentes.findFirst({
          where: { 
            cuentaMX: updateContribuyenteDto.cuentaMX,
            idContribuyente: { not: id },
          },
        });
        if (existingByCuenta) {
          throw new ConflictException(`Ya existe otro contribuyente con la cuenta MX ${updateContribuyenteDto.cuentaMX}`);
        }
      }

      const contribuyenteActualizado = await this.prisma.contribuyentes.update({
        where: { idContribuyente: id },
        data: {
          ...(updateContribuyenteDto.cuentaMX !== undefined && { cuentaMX: updateContribuyenteDto.cuentaMX }),
          ...(updateContribuyenteDto.tokenLlaveMexico !== undefined && { tokenLlaveMexico: updateContribuyenteDto.tokenLlaveMexico }),
          ...(updateContribuyenteDto.tipoPersona && { tipoPersona: updateContribuyenteDto.tipoPersona }),
          ...(updateContribuyenteDto.nombre !== undefined && { nombre: updateContribuyenteDto.nombre }),
          ...(updateContribuyenteDto.apellidoPaterno !== undefined && { apellidoPaterno: updateContribuyenteDto.apellidoPaterno }),
          ...(updateContribuyenteDto.apellidoMaterno !== undefined && { apellidoMaterno: updateContribuyenteDto.apellidoMaterno }),
          ...(updateContribuyenteDto.razonSocial !== undefined && { razonSocial: updateContribuyenteDto.razonSocial }),
          ...(updateContribuyenteDto.fechaNacimiento !== undefined && { 
            fechaNacimiento: updateContribuyenteDto.fechaNacimiento ? new Date(updateContribuyenteDto.fechaNacimiento) : null 
          }),
          ...(updateContribuyenteDto.genero !== undefined && { genero: updateContribuyenteDto.genero }),
          ...(updateContribuyenteDto.curp !== undefined && { curp: updateContribuyenteDto.curp }),
          ...(updateContribuyenteDto.rfc !== undefined && { rfc: updateContribuyenteDto.rfc }),
          ...(updateContribuyenteDto.activo !== undefined && { activo: updateContribuyenteDto.activo }),
          fechaActualizacion: new Date(),
          fechaUltimaActualizacion: new Date(),
          idUsuarioActualizacion: updateContribuyenteDto.idUsuarioCreacion,
          idUsuarioUltimaActualizacion: updateContribuyenteDto.idUsuarioCreacion,
        },
        include: {
          contactos_contribuyentes: true,
          direcciones_contribuyentes: true,
          datos_fiscales_contribuyentes: true,
        },
      });

      return contribuyenteActualizado;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      throw new Error(`Error al actualizar el contribuyente: ${error.message}`);
    }
  }
  
  async remove(id: number) {
    try {
      const contribuyente = await this.prisma.contribuyentes.findUnique({
        where: { idContribuyente: id },
        include: {
          adeudos: { select: { idAdeudo: true } },
          infracciones: { select: { idInfraccion: true } },
          vehiculos_oficiales: { select: { idVehiculoOficial: true } },
          pagos: { select: { idPago: true } },
        },
      });
      
      if (!contribuyente) {
        throw new NotFoundException(`Contribuyente con ID ${id} no encontrado`);
      }

      // Verificar si tiene relaciones que impidan la eliminación física
      const tieneRelaciones = contribuyente.adeudos.length > 0 || 
      contribuyente.infracciones.length > 0 || 
      contribuyente.vehiculos_oficiales.length > 0 ||
      contribuyente.pagos.length > 0;
      
      if (tieneRelaciones) {
        // Eliminación lógica
        const contribuyenteDesactivado = await this.prisma.contribuyentes.update({
          where: { idContribuyente: id },
          data: { 
            activo: false,
            fechaActualizacion: new Date(),
            fechaUltimaActualizacion: new Date(),
          },
        });
        return {
          message: 'Contribuyente desactivado correctamente (eliminación lógica)',
          contribuyente: contribuyenteDesactivado,
        };
      } else {
        // Eliminación física
        await this.prisma.contribuyentes.delete({
          where: { idContribuyente: id },
        });
        return {
          message: 'Contribuyente eliminado correctamente',
          contribuyente: contribuyente,
        };
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Error al eliminar el contribuyente: ${error.message}`);
    }
  }
  
  async findByRfc(rfc: string) {
    try {
      const contribuyente = await this.prisma.contribuyentes.findFirst({
        where: { rfc },
        include: {
          contactos_contribuyentes: {
            where: { esPrincipal: true },
          },
          direcciones_contribuyentes: {
            where: { esPrincipal: true },
          },
          datos_fiscales_contribuyentes: true,
        },
      });

      if (!contribuyente) {
        throw new NotFoundException(`No se encontró contribuyente con RFC ${rfc}`);
      }

      return contribuyente;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Error al buscar contribuyente por RFC: ${error.message}`);
    }
  }
  
  async findByCurp(curp: string) {
    try {
      const contribuyente = await this.prisma.contribuyentes.findFirst({
        where: { curp },
        include: {
          contactos_contribuyentes: {
            where: { esPrincipal: true },
          },
          direcciones_contribuyentes: {
            where: { esPrincipal: true },
          },
          datos_fiscales_contribuyentes: true,
        },
      });

      if (!contribuyente) {
        throw new NotFoundException(`No se encontró contribuyente con CURP ${curp}`);
      }

      return contribuyente;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Error al buscar contribuyente por CURP: ${error.message}`);
    }
  }
  
  async findByNombre(nombre: string) {
    try {
      if (!nombre || nombre.trim().length === 0) {
        throw new BadRequestException('El nombre es requerido para la búsqueda');
      }

      // Divide el nombre en palabras para búsqueda inteligente
      const palabras = nombre.trim().split(/\s+/);
      const conditions = palabras.map(palabra => ({
        OR: [
          { nombre: { contains: palabra, mode: 'insensitive' as const } },
          { apellidoPaterno: { contains: palabra, mode: 'insensitive' as const } },
          { apellidoMaterno: { contains: palabra, mode: 'insensitive' as const } },
        ]
      }));

      const where = { AND: conditions };

      const contribuyentes = await this.prisma.contribuyentes.findMany({
        where,
        orderBy: [
          { apellidoPaterno: 'asc' },
          { apellidoMaterno: 'asc' },
          { nombre: 'asc' },
          { razonSocial: 'asc' },
        ],
        include: {
          contactos_contribuyentes: {
            where: { esPrincipal: true },
          },
          direcciones_contribuyentes: {
            where: { esPrincipal: true },
          },
          _count: {
            select: {
              adeudos: true,
              infracciones: true,
              vehiculos_oficiales: true,
            },
          },
        },
        take: 50,
      });

      return {
        success: true,
        message: `Contribuyentes encontrados con nombre: ${nombre}`,
        data: {
          nombre: nombre.trim(),
          contribuyentes,
          total: contribuyentes.length,
        },
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new Error(`Error al buscar contribuyentes por nombre: ${error.message}`);
    }
  }
}