import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateFundamentosLegalesDto } from './dto/create-fundamentos-legales.dto';
import { UpdateFundamentosLegalesDto } from './dto/update-fundamentos-legales.dto';

@Injectable()
export class FundamentosLegalesService {
	constructor(
		private prisma: PrismaService,
		private codigoGenerator: CodigoGeneratorService,
	) {}

	async create(data: CreateFundamentosLegalesDto) {
		const usuarioExiste = await this.prisma.usuarios.findUnique({
			where: { id_usuario: data.idUsuarioCreacion }
		});

		if (!usuarioExiste) {
			throw new BadRequestException(`El usuario con ID "${data.idUsuarioCreacion}" no existe`);
		}

		const codigo = await this.codigoGenerator.generarCodigo('fundamentos_legales');

		return this.prisma.fundamentos_legales.create({
			data: {
				...data,
				codigo,
			},
			select: {
				idFundamento: true,
				codigo: true,
				nombre: true,
				descripcion: true,
				articuloCompleto: true,
				tipoFundamento: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true
			}
		});
	}

	async findAll(incluirInactivos: boolean = false) {
		const where = incluirInactivos ? {} : { activo: true };

		return this.prisma.fundamentos_legales.findMany({
			where,
			select: {
				idFundamento: true,
				codigo: true,
				nombre: true,
				descripcion: true,
				articuloCompleto: true,
				tipoFundamento: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true
			},
			orderBy: [
				{ tipoFundamento: 'asc' },
				{ codigo: 'asc' }
			]
		});
	}

	async findByTipo(tipoFundamento: string, incluirInactivos: boolean = false) {
		const where = incluirInactivos
			? { tipoFundamento }
			: { tipoFundamento, activo: true };

		return this.prisma.fundamentos_legales.findMany({
			where,
			select: {
				idFundamento: true,
				codigo: true,
				nombre: true,
				descripcion: true,
				articuloCompleto: true,
				tipoFundamento: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true
			},
			orderBy: { codigo: 'asc' }
		});
	}

	async findOne(id: number) {
		const fundamento = await this.prisma.fundamentos_legales.findUnique({
			where: { idFundamento: id },
			select: {
				idFundamento: true,
				codigo: true,
				nombre: true,
				descripcion: true,
				articuloCompleto: true,
				tipoFundamento: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true
			}
		});

		if (!fundamento) {
			throw new NotFoundException(`Fundamento legal con ID "${id}" no encontrado`);
		}

		return fundamento;
	}

	async update(id: number, data: UpdateFundamentosLegalesDto) {
		const fundamentoExiste = await this.prisma.fundamentos_legales.findUnique({
			where: { idFundamento: id }
		});

		if (!fundamentoExiste) {
			throw new NotFoundException(`Fundamento legal con ID "${id}" no encontrado`);
		}

		// Validar que el usuario de actualización exista si se proporciona
		if (data.idUsuarioUltimaActualizacion) {
			const usuarioExiste = await this.prisma.usuarios.findUnique({
				where: { id_usuario: data.idUsuarioUltimaActualizacion }
			});

			if (!usuarioExiste) {
				throw new BadRequestException(`El usuario con ID "${data.idUsuarioUltimaActualizacion}" no existe`);
			}
		}

		// Actualizar el fundamento legal
		return this.prisma.fundamentos_legales.update({
			where: { idFundamento: id },
			data: {
				...data,
				fechaUltimaActualizacion: new Date()
			},
			select: {
				idFundamento: true,
				codigo: true,
				nombre: true,
				descripcion: true,
				articuloCompleto: true,
				tipoFundamento: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true
			}
		});
	}

	async remove(id: number) {
		// Validar que el fundamento legal exista
		const fundamentoExiste = await this.prisma.fundamentos_legales.findUnique({
			where: { idFundamento: id }
		});

		if (!fundamentoExiste) {
			throw new NotFoundException(`Fundamento legal con ID "${id}" no encontrado`);
		}

		// Verificar si tiene conceptos de adeudo asociados
		const tieneConceptos = await this.prisma.conceptos_adeudo.count({
			where: { idFundamentoLegal: id }
		});

		if (tieneConceptos > 0) {
			throw new ConflictException(
				`No se puede eliminar el fundamento legal porque tiene ${tieneConceptos} concepto(s) de adeudo asociado(s). Considere desactivarlo en su lugar.`
			);
		}

		// Verificar si tiene retiros asociados
		const tieneRetiros = await this.prisma.retiros.count({
			where: { idFundamentoLegal: id }
		});

		if (tieneRetiros > 0) {
			throw new ConflictException(
				`No se puede eliminar el fundamento legal porque tiene ${tieneRetiros} retiro(s) asociado(s). Considere desactivarlo en su lugar.`
			);
		}

		// Soft delete: marcar como inactivo
		return this.prisma.fundamentos_legales.update({
			where: { idFundamento: id },
			data: {
				activo: false,
				fechaUltimaActualizacion: new Date()
			},
			select: {
				idFundamento: true,
				codigo: true,
				nombre: true,
				tipoFundamento: true,
				activo: true,
				fechaUltimaActualizacion: true
			}
		});
	}
}
