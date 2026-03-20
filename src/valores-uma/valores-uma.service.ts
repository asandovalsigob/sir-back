import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateValoresUmaDto } from './dto/create-valores-uma.dto';
import { UpdateValoresUmaDto } from './dto/update-valores-uma.dto';

@Injectable()
export class ValoresUmaService {
	constructor(private prisma: PrismaService) {}

	async create(data: CreateValoresUmaDto) {
		// Validar que el año no exista
		const existeAnio = await this.prisma.valores_uma.findUnique({
			where: { anio: data.anio }
		});

		if (existeAnio) {
			throw new ConflictException(`Ya existe un valor UMA registrado para el año ${data.anio}`);
		}

		// Validar que el usuario de creación exista
		const usuarioExiste = await this.prisma.usuarios.findUnique({
			where: { id_usuario: data.idUsuarioCreacion }
		});

		if (!usuarioExiste) {
			throw new BadRequestException(`El usuario con ID "${data.idUsuarioCreacion}" no existe`);
		}

		// Si se marca como vigente, desmarcar todos los demás
		if (data.esVigente) {
			await this.prisma.valores_uma.updateMany({
				where: { esVigente: true },
				data: { esVigente: false }
			});
		}

		// Transformar fechas de string a Date
		const dataToCreate: any = {
			...data,
			fechaVigencia: new Date(data.fechaVigencia),
			fechaPublicacionDOF: data.fechaPublicacionDOF ? new Date(data.fechaPublicacionDOF) : undefined,
			fechaRegistro: data.fechaRegistro ? new Date(data.fechaRegistro) : undefined,
			fechaUltimaActualizacion: data.fechaUltimaActualizacion ? new Date(data.fechaUltimaActualizacion) : undefined
		};

		// Crear el valor UMA
		return this.prisma.valores_uma.create({
			data: dataToCreate,
			select: {
				idValorUma: true,
				anio: true,
				valorDiario: true,
				valorMensual: true,
				valorAnual: true,
				fechaVigencia: true,
				esVigente: true,
				diarioOficial: true,
				fechaPublicacionDOF: true,
				fechaRegistro: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true
			}
		});
	}

	async findAll() {
		return this.prisma.valores_uma.findMany({
			select: {
				idValorUma: true,
				anio: true,
				valorDiario: true,
				valorMensual: true,
				valorAnual: true,
				fechaVigencia: true,
				esVigente: true,
				diarioOficial: true,
				fechaPublicacionDOF: true,
				fechaRegistro: true,
				fechaUltimaActualizacion: true
			},
			orderBy: { anio: 'desc' }
		});
	}

	async findVigente() {
		const valorVigente = await this.prisma.valores_uma.findFirst({
			where: { esVigente: true },
			select: {
				idValorUma: true,
				anio: true,
				valorDiario: true,
				valorMensual: true,
				valorAnual: true,
				fechaVigencia: true,
				esVigente: true,
				diarioOficial: true,
				fechaPublicacionDOF: true,
				fechaRegistro: true,
				fechaUltimaActualizacion: true
			}
		});

		if (!valorVigente) {
			throw new NotFoundException('No hay ningún valor UMA marcado como vigente');
		}

		return valorVigente;
	}

	async findByAnio(anio: number) {
		const valorUma = await this.prisma.valores_uma.findUnique({
			where: { anio },
			select: {
				idValorUma: true,
				anio: true,
				valorDiario: true,
				valorMensual: true,
				valorAnual: true,
				fechaVigencia: true,
				esVigente: true,
				diarioOficial: true,
				fechaPublicacionDOF: true,
				fechaRegistro: true,
				fechaUltimaActualizacion: true
			}
		});

		if (!valorUma) {
			throw new NotFoundException(`No se encontró valor UMA para el año ${anio}`);
		}

		return valorUma;
	}

	async findOne(id: number) {
		const valorUma = await this.prisma.valores_uma.findUnique({
			where: { idValorUma: id },
			select: {
				idValorUma: true,
				anio: true,
				valorDiario: true,
				valorMensual: true,
				valorAnual: true,
				fechaVigencia: true,
				esVigente: true,
				diarioOficial: true,
				fechaPublicacionDOF: true,
				fechaRegistro: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true
			}
		});

		if (!valorUma) {
			throw new NotFoundException(`Valor UMA con ID "${id}" no encontrado`);
		}

		return valorUma;
	}

	async update(id: number, data: UpdateValoresUmaDto) {
		// Validar que el valor UMA exista
		const valorUmaExiste = await this.prisma.valores_uma.findUnique({
			where: { idValorUma: id }
		});

		if (!valorUmaExiste) {
			throw new NotFoundException(`Valor UMA con ID "${id}" no encontrado`);
		}

		// Si se está actualizando el año, validar que no exista otro con ese año
		if (data.anio && data.anio !== valorUmaExiste.anio) {
			const existeOtroAnio = await this.prisma.valores_uma.findUnique({
				where: { anio: data.anio }
			});

			if (existeOtroAnio) {
				throw new ConflictException(`Ya existe otro valor UMA registrado para el año ${data.anio}`);
			}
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

		// Si se marca como vigente, desmarcar todos los demás
		if (data.esVigente === true) {
			await this.prisma.valores_uma.updateMany({
				where: {
					esVigente: true,
					idValorUma: { not: id }
				},
				data: { esVigente: false }
			});
		}

		// Transformar fechas de string a Date
		const dataToUpdate: any = {
			...data,
			fechaVigencia: data.fechaVigencia ? new Date(data.fechaVigencia) : undefined,
			fechaPublicacionDOF: data.fechaPublicacionDOF ? new Date(data.fechaPublicacionDOF) : undefined,
			fechaUltimaActualizacion: new Date()
		};

		// Actualizar el valor UMA
		return this.prisma.valores_uma.update({
			where: { idValorUma: id },
			data: dataToUpdate,
			select: {
				idValorUma: true,
				anio: true,
				valorDiario: true,
				valorMensual: true,
				valorAnual: true,
				fechaVigencia: true,
				esVigente: true,
				diarioOficial: true,
				fechaPublicacionDOF: true,
				fechaRegistro: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true
			}
		});
	}

	async remove(id: number) {
		// Los valores UMA son datos históricos críticos y NO deben eliminarse
		throw new ForbiddenException(
			'No se permite eliminar valores UMA. Estos son registros históricos que deben conservarse. ' +
			'Si el valor es incorrecto, puede actualizarlo o marcarlo como no vigente.'
		);
	}
}
