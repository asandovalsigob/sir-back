import { Injectable, BadRequestException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateYardasDto } from './dto/create-yardas.dto';
import { UpdateYardasDto } from './dto/update-yardas.dto';

@Injectable()
export class YardasService {
	constructor(
		private prisma: PrismaService,
		private codigoGenerator: CodigoGeneratorService,
	) {}

	async create(data: CreateYardasDto) {
		try {
			// Generar código automáticamente
			const codigo = await this.codigoGenerator.generarCodigo('yardas');

			const yarda = await this.prisma.yardas.create({
				data: {
					...data,
					codigo,
				},
			});

			return {
				success: true,
				message: 'Yarda creada exitosamente',
				data: yarda,
			};
		} catch (error) {
			console.error('Error al crear yarda:', error);
			if (error instanceof BadRequestException) {
				throw error;
			}
			throw new InternalServerErrorException('Error interno del servidor al crear la yarda');
		}
	}

	async findAll() {
		try {
			const yardas = await this.prisma.yardas.findMany({
				orderBy: { fechaCreacion: 'desc' },
			});

			return {
				success: true,
				message: 'Yardas obtenidas exitosamente',
				data: yardas,
			};
		} catch (error) {
			console.error('Error al obtener yardas:', error);
			throw new InternalServerErrorException('Error interno del servidor al obtener las yardas');
		}
	}

	async findOne(id: number) {
		try {
			if (!id || id <= 0) {
				throw new BadRequestException('El ID de la yarda debe ser un número válido mayor a 0');
			}

			const yarda = await this.prisma.yardas.findUnique({
				where: { idYarda: id },
				include: {
					retiros: {
						select: {
							idRetiro: true,
							fechaRetiro: true,
							estadoRetiro: true,
						},
						orderBy: { fechaRetiro: 'desc' },
						take: 10,
					},
				},
			});

			if (!yarda) {
				throw new NotFoundException(`Yarda con ID ${id} no encontrada`);
			}

			return {
				success: true,
				message: 'Yarda obtenida exitosamente',
				data: yarda,
			};
		} catch (error) {
			console.error('Error al obtener yarda:', error);
			if (error instanceof NotFoundException || error instanceof BadRequestException) {
				throw error;
			}
			throw new InternalServerErrorException('Error interno del servidor al obtener la yarda');
		}
	}

	async update(id: number, data: UpdateYardasDto) {
		try {
			if (!id || id <= 0) {
				throw new BadRequestException('El ID de la yarda debe ser un número válido mayor a 0');
			}

			// Verificar que la yarda existe
			const yardaExistente = await this.prisma.yardas.findUnique({
				where: { idYarda: id },
			});

			if (!yardaExistente) {
				throw new NotFoundException(`Yarda con ID ${id} no encontrada`);
			}

			// Preparar datos para actualización
			const updateData: any = {
				...data,
				fechaUltimaActualizacion: new Date(),
			};

			const yardaActualizada = await this.prisma.yardas.update({
				where: { idYarda: id },
				data: updateData,
			});

			return {
				success: true,
				message: 'Yarda actualizada exitosamente',
				data: yardaActualizada,
			};
		} catch (error) {
			console.error('Error al actualizar yarda:', error);
			if (error instanceof NotFoundException || error instanceof BadRequestException) {
				throw error;
			}
			throw new InternalServerErrorException('Error interno del servidor al actualizar la yarda');
		}
	}

	async remove(id: number) {
		try {
			if (!id || id <= 0) {
				throw new BadRequestException('El ID de la yarda debe ser un número válido mayor a 0');
			}

			const yardaExistente = await this.prisma.yardas.findUnique({
				where: { idYarda: id },
				include: {
					retiros: true,
				},
			});

			if (!yardaExistente) {
				throw new NotFoundException(`Yarda con ID ${id} no encontrada`);
			}

			// Verificar si tiene retiros asociados
			if (yardaExistente.retiros.length > 0) {
				throw new BadRequestException(
					'No se puede eliminar una yarda que tiene retiros asociados. Considere desactivarla en su lugar.',
				);
			}

			const yardaEliminada = await this.prisma.yardas.delete({
				where: { idYarda: id },
			});

			return {
				success: true,
				message: 'Yarda eliminada exitosamente',
				data: yardaEliminada,
			};
		} catch (error) {
			console.error('Error al eliminar yarda:', error);
			if (error instanceof NotFoundException || error instanceof BadRequestException) {
				throw error;
			}
			throw new InternalServerErrorException('Error interno del servidor al eliminar la yarda');
		}
	}
}
