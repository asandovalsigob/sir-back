import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateInfraccionConceptoDto } from './dto/create-infraccion-concepto.dto';
import { UpdateInfraccionConceptoDto } from './dto/update-infraccion-concepto.dto';

@Injectable()
export class InfraccionConceptosService {
  constructor(private prisma: PrismaService) {}

  async create(conceptos: CreateInfraccionConceptoDto[]) {
    // Validar que el array no esté vacío
    if (!Array.isArray(conceptos) || conceptos.length === 0) {
      throw new BadRequestException('Debe proporcionar al menos un concepto en el array.');
    }

    // Validar que todos los conceptos tengan el mismo idInfraccion
    const primerIdInfraccion = conceptos[0].idInfraccion;
    const todosIguales = conceptos.every(c => c.idInfraccion === primerIdInfraccion);

    if (!todosIguales) {
      throw new BadRequestException('Todos los conceptos deben pertenecer a la misma infracción (mismo idInfraccion).');
    }

    // Validar cada concepto
    for (const data of conceptos) {
      if (!data.idUsuarioCreacion || data.idUsuarioCreacion <= 0) {
        throw new BadRequestException('El campo idUsuarioCreacion es requerido y debe ser un número válido mayor a 0.');
      }

      let uma: number | undefined = undefined;
      if (typeof data.umaAplicada === 'string') {
        const strUma: string = data.umaAplicada;
        if (strUma.trim() !== '') {
          uma = Number(strUma);
        }
      } else if (typeof data.umaAplicada === 'number') {
        uma = data.umaAplicada;
      }
      if (uma === undefined || uma === null || isNaN(uma) || uma < -999999.99 || uma > 999999.99) {
        throw new BadRequestException('El valor de umaAplicada es inválido. Debe ser un número entre -999999.99 y 999999.99, con hasta 2 decimales.');
      }
      data.umaAplicada = uma;
    }

    // Usar transacción para reemplazar todos los conceptos de la infracción
    return await this.prisma.$transaction(async (prisma) => {
      // 1. Eliminar todos los conceptos existentes de esta infracción
      await prisma.infraccion_conceptos.deleteMany({
        where: { idInfraccion: primerIdInfraccion }
      });

      // 2. Crear los nuevos conceptos
      const conceptosCreados = await Promise.all(
        conceptos.map(concepto =>
          prisma.infraccion_conceptos.create({ data: concepto })
        )
      );

      return conceptosCreados;
    });
  }

  findAll() {
    return this.prisma.infraccion_conceptos.findMany();
  }

  findOne(id: number) {
    return this.prisma.infraccion_conceptos.findUnique({ where: { idInfraccionConcepto: id } });
  }

  update(id: number, data: UpdateInfraccionConceptoDto) {
    if (data.idUsuarioCreacion !== undefined && (!data.idUsuarioCreacion || data.idUsuarioCreacion <= 0)) {
      throw new BadRequestException('El campo idUsuarioCreacion debe ser un número válido mayor a 0 si se proporciona.');
    }
  // Log de depuración para ver el valor y tipo recibido
  // eslint-disable-next-line no-console
  console.log('DEBUG umaAplicada (update):', data.umaAplicada, typeof data.umaAplicada);
    // Validar umaAplicada si viene en el update: Decimal(8,2) => -999999.99 a 999999.99
    if (data.umaAplicada !== undefined && data.umaAplicada !== null) {
      let uma: number | undefined = undefined;
      if (typeof data.umaAplicada === 'string') {
        const strUma: string = data.umaAplicada;
        if (strUma.trim() !== '') {
          uma = Number(strUma);
        }
      } else if (typeof data.umaAplicada === 'number') {
        uma = data.umaAplicada;
      }
      if (uma === undefined || uma === null || isNaN(uma) || uma < -999999.99 || uma > 999999.99) {
        throw new BadRequestException('El valor de umaAplicada es inválido. Debe ser un número entre -999999.99 y 999999.99, con hasta 2 decimales.');
      }
      data.umaAplicada = uma;
    }
    return this.prisma.infraccion_conceptos.update({ where: { idInfraccionConcepto: id }, data });
  }

  remove(id: number) {
    return this.prisma.infraccion_conceptos.delete({ where: { idInfraccionConcepto: id } });
  }
}
