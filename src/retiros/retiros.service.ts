import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateRetiroDto } from './dto/create-retiro.dto';
import { UpdateRetiroDto } from './dto/update-retiro.dto';
import { FiltrarRetirosDto } from './dto/filtrar-retiros.dto';

@Injectable()
export class RetirosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateRetiroDto) {

    // Validación de IDs requeridos (deben ser números positivos)
    if (!data.idInfraccion || data.idInfraccion <= 0) {
      throw new BadRequestException('idInfraccion debe ser un número válido mayor a 0');
    }
    
    if (!data.idFundamentoLegal || data.idFundamentoLegal <= 0) {
      throw new BadRequestException('idFundamentoLegal debe ser un número válido mayor a 0');
    }
    
    if (!data.idObjetoRetiro || data.idObjetoRetiro <= 0) {
      throw new BadRequestException('idObjetoRetiro debe ser un número válido mayor a 0');
    }
    
    if (!data.idOficialRetiro || data.idOficialRetiro <= 0) {
      throw new BadRequestException('idOficialRetiro debe ser un número válido mayor a 0');
    }

    // Validar que el folioRetiro no exista
    if (data.folioRetiro) {
      const folioExistente = await this.prisma.retiros.findUnique({
        where: { folioRetiro: data.folioRetiro },
      });
      if (folioExistente) {
        throw new BadRequestException(`El folioRetiro ${data.folioRetiro} ya existe. Por favor utilice un folio diferente.`);
      }
    }

    // Validar existencia de IDs de referencia obligatorios
    const [infraccion, fundamento, objeto, oficial] = await Promise.all([
      this.prisma.infracciones.findUnique({ where: { idInfraccion: data.idInfraccion } }),
      this.prisma.fundamentos_legales.findUnique({ where: { idFundamento: data.idFundamentoLegal } }),
      this.prisma.objetos_retiro.findUnique({ where: { idObjetoRetiro: data.idObjetoRetiro } }),
      this.prisma.oficiales.findUnique({ where: { idOficial: data.idOficialRetiro } }),
    ]);

    if (!infraccion) {
      throw new BadRequestException(`El idInfraccion ${data.idInfraccion} no es válido o no existe en el sistema.`);
    }
    if (!fundamento) {
      throw new BadRequestException(`El idFundamentoLegal ${data.idFundamentoLegal} no es válido o no existe en el sistema.`);
    }
    if (!objeto) {
      throw new BadRequestException(`El idObjetoRetiro ${data.idObjetoRetiro} no es válido o no existe en el sistema.`);
    }
    if (!oficial) {
      throw new BadRequestException(`El idOficialRetiro ${data.idOficialRetiro} no es válido o no existe en el sistema.`);
    }

    // Validar opcionales si vienen en el DTO
    if (data.idYarda && data.idYarda > 0) {
      const yarda = await this.prisma.yardas.findUnique({ where: { idYarda: data.idYarda } });
      if (!yarda) {
        throw new BadRequestException(`El idYarda ${data.idYarda} no es válido o no existe en el sistema.`);
      }
    }
    if (data.idGrua && data.idGrua > 0) {
      const grua = await this.prisma.gruas.findUnique({ where: { idGrua: data.idGrua } });
      if (!grua) {
        throw new BadRequestException(`El idGrua ${data.idGrua} no es válido o no existe en el sistema.`);
      }
    }

    return this.prisma.retiros.create({ 
      data,
      include: {
        infracciones: {
          select: {
            folio: true,
            fechaHora: true,
          },
        },
        fundamentos_legales: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
        objetos_retiro: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
        oficial_retiro: {
          select: {
            numeroOficial: true,
            nombre: true,
            apellidoPaterno: true,
            apellidoMaterno: true,
          },
        },
        yardas: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
        gruas: {
          select: {
            codigo: true,
            nombre: true,
          },
        },
      },
    });
  }

  async findAll(filtros: FiltrarRetirosDto) {
    try {
      const where: any = {};
      let page = 1;
      let pageSize = 20;

      if (filtros) {
        if (filtros.folioRetiro) {
          where.folioRetiro = { contains: filtros.folioRetiro, mode: 'insensitive' };
        }
        if (filtros.idInfraccion) {
          where.idInfraccion = filtros.idInfraccion;
        }
        if (filtros.estadoRetiro) {
          where.estadoRetiro = filtros.estadoRetiro;
        }
        if (filtros.idYarda) {
          where.idYarda = filtros.idYarda;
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

      const [retiros, total] = await Promise.all([
        this.prisma.retiros.findMany({
          where,
          orderBy: { fechaRegistro: 'desc' },
          include: {
            infracciones: {
              select: {
                folio: true,
                fechaHora: true,
                idEstado: true,
              },
            },
            fundamentos_legales: {
              select: {
                idFundamento: true,
                codigo: true,
                nombre: true,
              },
            },
            objetos_retiro: {
              select: {
                idObjetoRetiro: true,
                codigo: true,
                nombre: true,
              },
            },
            oficial_retiro: {
              select: {
                idOficial: true,
                numeroOficial: true,
                nombre: true,
                apellidoPaterno: true,
                apellidoMaterno: true,
              },
            },
            yardas: {
              select: {
                idYarda: true,
                codigo: true,
                nombre: true,
                direccion: true,
              },
            },
            gruas: {
              select: {
                idGrua: true,
                codigo: true,
                nombre: true,
                placas: true,
              },
            },
          },
          skip,
          take,
        }),
        this.prisma.retiros.count({ where }),
      ]);

      const totalPages = Math.ceil(total / pageSize);

      return {
        data: retiros,
        total,
        page,
        pageSize,
        totalPages,
      };
    } catch (error) {
      console.error('Error al obtener retiros:', error);
      throw new InternalServerErrorException('Error interno del servidor al obtener los retiros');
    }
  }

  async findOne(id: number) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del retiro debe ser un número válido mayor a 0');
      }

      const retiro = await this.prisma.retiros.findUnique({
        where: { idRetiro: id },
        include: {
          infracciones: {
            select: {
              folio: true,
              fechaHora: true,
              idEstado: true,
            },
          },
          fundamentos_legales: true,
          objetos_retiro: true,
          oficial_retiro: {
            select: {
              idOficial: true,
              numeroOficial: true,
              nombre: true,
              apellidoPaterno: true,
              apellidoMaterno: true,
            },
          },
          yardas: true,
          gruas: true,
        },
      });

      if (!retiro) {
        throw new BadRequestException(`Retiro con ID ${id} no encontrado`);
      }

      return {
        success: true,
        message: 'Retiro obtenido exitosamente',
        data: retiro,
      };
    } catch (error) {
      console.error('Error al obtener retiro:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al obtener el retiro');
    }
  }

  async update(id: number, data: UpdateRetiroDto) {
    try {
      if (!id || id <= 0) {
        throw new BadRequestException('El ID del retiro debe ser un número válido mayor a 0');
      }

      // Verificar que el retiro existe
      const retiroExistente = await this.prisma.retiros.findUnique({
        where: { idRetiro: id },
      });

      if (!retiroExistente) {
        throw new BadRequestException(`Retiro con ID ${id} no encontrado`);
      }

      // Validar IDs si vienen en el update (deben ser números positivos)
      if (data.idInfraccion && data.idInfraccion <= 0) {
        throw new BadRequestException('idInfraccion debe ser un número válido mayor a 0');
      }
      if (data.idFundamentoLegal && data.idFundamentoLegal <= 0) {
        throw new BadRequestException('idFundamentoLegal debe ser un número válido mayor a 0');
      }
      if (data.idObjetoRetiro && data.idObjetoRetiro <= 0) {
        throw new BadRequestException('idObjetoRetiro debe ser un número válido mayor a 0');
      }
      if (data.idOficialRetiro && data.idOficialRetiro <= 0) {
        throw new BadRequestException('idOficialRetiro debe ser un número válido mayor a 0');
      }

      // Validar existencia de referencias si se están actualizando
      if (data.idInfraccion) {
        const infraccion = await this.prisma.infracciones.findUnique({
          where: { idInfraccion: data.idInfraccion },
        });
        if (!infraccion) throw new BadRequestException('idInfraccion no es válido');
      }

      if (data.idFundamentoLegal) {
        const fundamento = await this.prisma.fundamentos_legales.findUnique({
          where: { idFundamento: data.idFundamentoLegal },
        });
        if (!fundamento) throw new BadRequestException('idFundamentoLegal no es válido');
      }

      if (data.idObjetoRetiro) {
        const objeto = await this.prisma.objetos_retiro.findUnique({
          where: { idObjetoRetiro: data.idObjetoRetiro },
        });
        if (!objeto) throw new BadRequestException('idObjetoRetiro no es válido');
      }

      if (data.idOficialRetiro) {
        const oficial = await this.prisma.oficiales.findUnique({
          where: { idOficial: data.idOficialRetiro },
        });
        if (!oficial) throw new BadRequestException('idOficialRetiro no es válido');
      }

      if (data.idYarda && data.idYarda > 0) {
        const yarda = await this.prisma.yardas.findUnique({
          where: { idYarda: data.idYarda },
        });
        if (!yarda) throw new BadRequestException('idYarda no es válido');
      }

      if (data.idGrua && data.idGrua > 0) {
        const grua = await this.prisma.gruas.findUnique({
          where: { idGrua: data.idGrua },
        });
        if (!grua) throw new BadRequestException('idGrua no es válido');
      }

      // Preparar datos para actualización
      const updateData: any = {
        ...data,
        fechaUltimaActualizacion: new Date(),
      };

      // Remover campos undefined
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      const retiroActualizado = await this.prisma.retiros.update({
        where: { idRetiro: id },
        data: updateData,
        include: {
          infracciones: true,
          fundamentos_legales: true,
          objetos_retiro: true,
          oficial_retiro: true,
          yardas: true,
          gruas: true,
        },
      });

      return {
        success: true,
        message: 'Retiro actualizado exitosamente',
        data: retiroActualizado,
      };
    } catch (error) {
      console.error('Error al actualizar retiro:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error interno del servidor al actualizar el retiro');
    }
  }

  remove(id: number) {
    return this.prisma.retiros.delete({ where: { idRetiro: id } });
  }
}
