import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateSubmarcaVehiculoDto } from './dto/create-submarca-vehiculo.dto';
import { UpdateSubmarcaVehiculoDto } from './dto/update-submarca-vehiculo.dto';

@Injectable()
export class SubmarcasVehiculoService {
	constructor(private prisma: PrismaService) {}

	create(data: CreateSubmarcaVehiculoDto) {
		return this.prisma.submarcas_vehiculo.create({ data });
	}

	findAll() {
		return this.prisma.submarcas_vehiculo.findMany();
	}

	findOne(id: number) {
		return this.prisma.submarcas_vehiculo.findUnique({ where: { idSubmarca: id } });
	}

	update(id: number, data: UpdateSubmarcaVehiculoDto) {
		return this.prisma.submarcas_vehiculo.update({ where: { idSubmarca: id }, data });
	}

	remove(id: number) {
		return this.prisma.submarcas_vehiculo.delete({ where: { idSubmarca: id } });
	}
}
