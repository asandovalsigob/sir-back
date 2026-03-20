import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CodigoGeneratorService } from '../common/services/codigo-generator.service';
import { CreateTipoAdeudoDto } from './dto/create-tipo-adeudo.dto';
import { UpdateTipoAdeudoDto } from './dto/update-tipo-adeudo.dto';
import { FiltrarTiposAdeudoDto } from './dto/filtrar-tipos-adeudo.dto';

@Injectable()
export class TiposAdeudoService {
	constructor(
		private prisma: PrismaService,
		private codigoGenerator: CodigoGeneratorService,
	) {}

	async create(data: CreateTipoAdeudoDto) {
		const usuarioExiste = await this.prisma.usuarios.findUnique({
			where: { id_usuario: data.idUsuarioCreacion }
		});

		if (!usuarioExiste) {
			throw new BadRequestException(`El usuario con ID "${data.idUsuarioCreacion}" no existe`);
		}

		const codigo = await this.codigoGenerator.generarCodigo('tipos_adeudo');

		return this.prisma.tipos_adeudo.create({
			data: {
				...data,
				codigo,
			},
			select: {
				idTipoAdeudo: true,
				codigo: true,
				nombre: true,
				descripcion: true,
				clasificacionIngreso: true,
				cuentaContable: true,
				permiteDescuentos: true,
				permiteReincidencia: true,
				requiereVehiculo: true,
				requierePropiedad: true,
				requiereNegocio: true,
				generaRecargos: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true
			}
		});
	}

	async findAll(filtros?: FiltrarTiposAdeudoDto) {
		const where: any = {};
		let page = 1;
		let pageSize = 20;

		if (filtros) {
			if (filtros.codigo) {
				where.codigo = { contains: filtros.codigo, mode: 'insensitive' };
			}
			if (filtros.nombre) {
				where.nombre = { contains: filtros.nombre, mode: 'insensitive' };
			}
			if (filtros.activo !== undefined) {
				where.activo = filtros.activo;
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

		const [tiposAdeudo, total] = await Promise.all([
			this.prisma.tipos_adeudo.findMany({
				where,
				select: {
					idTipoAdeudo: true,
					codigo: true,
					nombre: true,
					descripcion: true,
					clasificacionIngreso: true,
					cuentaContable: true,
					permiteDescuentos: true,
					permiteReincidencia: true,
					requiereVehiculo: true,
					requierePropiedad: true,
					requiereNegocio: true,
					generaRecargos: true,
					activo: true,
					fechaCreacion: true,
					fechaUltimaActualizacion: true
				},
				orderBy: { nombre: 'asc' },
				skip,
				take,
			}),
			this.prisma.tipos_adeudo.count({ where })
		]);

		return {
			data: tiposAdeudo,
			total,
			page,
			pageSize,
			totalPages: Math.ceil(total / pageSize)
		};
	}

	async findOne(id: number) {
		const tipoAdeudo = await this.prisma.tipos_adeudo.findUnique({
			where: { idTipoAdeudo: id },
			select: {
				idTipoAdeudo: true,
				codigo: true,
				nombre: true,
				descripcion: true,
				clasificacionIngreso: true,
				cuentaContable: true,
				permiteDescuentos: true,
				permiteReincidencia: true,
				requiereVehiculo: true,
				requierePropiedad: true,
				requiereNegocio: true,
				generaRecargos: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true
			}
		});

		if (!tipoAdeudo) {
			throw new NotFoundException(`Tipo de adeudo con ID "${id}" no encontrado`);
		}

		return tipoAdeudo;
	}

	async update(id: number, data: UpdateTipoAdeudoDto) {
		const tipoAdeudoExiste = await this.prisma.tipos_adeudo.findUnique({
			where: { idTipoAdeudo: id }
		});

		if (!tipoAdeudoExiste) {
			throw new NotFoundException(`Tipo de adeudo con ID "${id}" no encontrado`);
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

		// Actualizar el tipo de adeudo
		return this.prisma.tipos_adeudo.update({
			where: { idTipoAdeudo: id },
			data: {
				...data,
				fechaUltimaActualizacion: new Date()
			},
			select: {
				idTipoAdeudo: true,
				codigo: true,
				nombre: true,
				descripcion: true,
				clasificacionIngreso: true,
				cuentaContable: true,
				permiteDescuentos: true,
				permiteReincidencia: true,
				requiereVehiculo: true,
				requierePropiedad: true,
				requiereNegocio: true,
				generaRecargos: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true
			}
		});
	}

	async remove(id: number) {
		// Validar que el tipo de adeudo exista
		const tipoAdeudoExiste = await this.prisma.tipos_adeudo.findUnique({
			where: { idTipoAdeudo: id }
		});

		if (!tipoAdeudoExiste) {
			throw new NotFoundException(`Tipo de adeudo con ID "${id}" no encontrado`);
		}

		// Verificar si tiene adeudos asociados
		const tieneAdeudos = await this.prisma.adeudos.count({
			where: { idTipoAdeudo: id }
		});

		if (tieneAdeudos > 0) {
			throw new ConflictException(
				`No se puede eliminar el tipo de adeudo porque tiene ${tieneAdeudos} adeudo(s) asociado(s). Considere desactivarlo en su lugar.`
			);
		}

		// Soft delete: marcar como inactivo
		return this.prisma.tipos_adeudo.update({
			where: { idTipoAdeudo: id },
			data: {
				activo: false,
				fechaUltimaActualizacion: new Date()
			},
			select: {
				idTipoAdeudo: true,
				codigo: true,
				nombre: true,
				activo: true,
				fechaUltimaActualizacion: true
			}
		});
	}
}
