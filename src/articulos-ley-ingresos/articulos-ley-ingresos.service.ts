import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateArticulosLeyIngresosDto } from './dto/create-articulos-ley-ingresos.dto';
import { UpdateArticulosLeyIngresosDto } from './dto/update-articulos-ley-ingresos.dto';

@Injectable()
export class ArticulosLeyIngresosService {
	constructor(private prisma: PrismaService) {}

	async create(data: CreateArticulosLeyIngresosDto) {
		// Validar que la ley de ingresos exista
		const leyExiste = await this.prisma.ley_ingresos.findUnique({
			where: { idLeyIngresos: data.idLeyIngresos }
		});

		if (!leyExiste) {
			throw new BadRequestException(`La ley de ingresos con ID "${data.idLeyIngresos}" no existe`);
		}

		// Validar que el usuario de creación exista
		const usuarioExiste = await this.prisma.usuarios.findUnique({
			where: { id_usuario: data.idUsuarioCreacion }
		});

		if (!usuarioExiste) {
			throw new BadRequestException(`El usuario con ID "${data.idUsuarioCreacion}" no existe`);
		}

		// Validar unicidad del constraint compuesto (idLeyIngresos, numeroArticulo, fraccion, inciso, parrafo)
		const existeArticulo = await this.prisma.articulos_ley_ingresos.findFirst({
			where: {
				idLeyIngresos: data.idLeyIngresos,
				numeroArticulo: data.numeroArticulo,
				fraccion: data.fraccion || null,
				inciso: data.inciso || null,
				parrafo: data.parrafo || null
			}
		});

		if (existeArticulo) {
			throw new ConflictException(
				`Ya existe un artículo con la misma combinación: Artículo ${data.numeroArticulo}` +
				(data.fraccion ? `, Fracción ${data.fraccion}` : '') +
				(data.inciso ? `, Inciso ${data.inciso}` : '') +
				(data.parrafo ? `, Párrafo ${data.parrafo}` : '')
			);
		}

		// Crear el artículo
		return this.prisma.articulos_ley_ingresos.create({
			data,
			select: {
				idArticuloLey: true,
				idLeyIngresos: true,
				numeroArticulo: true,
				fraccion: true,
				inciso: true,
				parrafo: true,
				titulo: true,
				textoCompleto: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true,
				ley_ingresos: {
					select: {
						idLeyIngresos: true,
						anioVigencia: true,
						numeroLey: true
					}
				}
			}
		});
	}

	async findAll(incluirInactivos: boolean = false) {
		const where = incluirInactivos ? {} : { activo: true };

		return this.prisma.articulos_ley_ingresos.findMany({
			where,
			select: {
				idArticuloLey: true,
				idLeyIngresos: true,
				numeroArticulo: true,
				fraccion: true,
				inciso: true,
				parrafo: true,
				titulo: true,
				textoCompleto: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true,
				ley_ingresos: {
					select: {
						idLeyIngresos: true,
						anioVigencia: true,
						numeroLey: true
					}
				}
			},
			orderBy: [
				{ ley_ingresos: { anioVigencia: 'desc' } },
				{ numeroArticulo: 'asc' },
				{ fraccion: 'asc' },
				{ inciso: 'asc' },
				{ parrafo: 'asc' }
			]
		});
	}

	async findOne(id: number) {
		const articulo = await this.prisma.articulos_ley_ingresos.findUnique({
			where: { idArticuloLey: id },
			select: {
				idArticuloLey: true,
				idLeyIngresos: true,
				numeroArticulo: true,
				fraccion: true,
				inciso: true,
				parrafo: true,
				titulo: true,
				textoCompleto: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true,
				ley_ingresos: {
					select: {
						idLeyIngresos: true,
						anioVigencia: true,
						numeroLey: true,
						fechaInicioVigencia: true,
						fechaFinVigencia: true,
						esVigente: true
					}
				}
			}
		});

		if (!articulo) {
			throw new NotFoundException(`Artículo de ley con ID "${id}" no encontrado`);
		}

		return articulo;
	}

	async update(id: number, data: UpdateArticulosLeyIngresosDto) {
		// Validar que el artículo exista
		const articuloExiste = await this.prisma.articulos_ley_ingresos.findUnique({
			where: { idArticuloLey: id }
		});

		if (!articuloExiste) {
			throw new NotFoundException(`Artículo de ley con ID "${id}" no encontrado`);
		}

		// Si se está actualizando idLeyIngresos, validar que exista
		if (data.idLeyIngresos && data.idLeyIngresos !== articuloExiste.idLeyIngresos) {
			const leyExiste = await this.prisma.ley_ingresos.findUnique({
				where: { idLeyIngresos: data.idLeyIngresos }
			});

			if (!leyExiste) {
				throw new BadRequestException(`La ley de ingresos con ID "${data.idLeyIngresos}" no existe`);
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

		// Validar constraint único compuesto si se actualizan esos campos
		const camposUnicos = {
			idLeyIngresos: data.idLeyIngresos ?? articuloExiste.idLeyIngresos,
			numeroArticulo: data.numeroArticulo ?? articuloExiste.numeroArticulo,
			fraccion: data.fraccion !== undefined ? data.fraccion : articuloExiste.fraccion,
			inciso: data.inciso !== undefined ? data.inciso : articuloExiste.inciso,
			parrafo: data.parrafo !== undefined ? data.parrafo : articuloExiste.parrafo
		};

		const existeOtroArticulo = await this.prisma.articulos_ley_ingresos.findFirst({
			where: {
				idLeyIngresos: camposUnicos.idLeyIngresos,
				numeroArticulo: camposUnicos.numeroArticulo,
				fraccion: camposUnicos.fraccion || null,
				inciso: camposUnicos.inciso || null,
				parrafo: camposUnicos.parrafo || null,
				idArticuloLey: { not: id }
			}
		});

		if (existeOtroArticulo) {
			throw new ConflictException(
				`Ya existe otro artículo con la misma combinación: Artículo ${camposUnicos.numeroArticulo}` +
				(camposUnicos.fraccion ? `, Fracción ${camposUnicos.fraccion}` : '') +
				(camposUnicos.inciso ? `, Inciso ${camposUnicos.inciso}` : '') +
				(camposUnicos.parrafo ? `, Párrafo ${camposUnicos.parrafo}` : '')
			);
		}

		// Actualizar el artículo
		return this.prisma.articulos_ley_ingresos.update({
			where: { idArticuloLey: id },
			data: {
				...data,
				fechaUltimaActualizacion: new Date()
			},
			select: {
				idArticuloLey: true,
				idLeyIngresos: true,
				numeroArticulo: true,
				fraccion: true,
				inciso: true,
				parrafo: true,
				titulo: true,
				textoCompleto: true,
				activo: true,
				fechaCreacion: true,
				fechaUltimaActualizacion: true,
				idUsuarioCreacion: true,
				idUsuarioUltimaActualizacion: true,
				ley_ingresos: {
					select: {
						idLeyIngresos: true,
						anioVigencia: true,
						numeroLey: true
					}
				}
			}
		});
	}

	async remove(id: number) {
		// Validar que el artículo exista
		const articuloExiste = await this.prisma.articulos_ley_ingresos.findUnique({
			where: { idArticuloLey: id }
		});

		if (!articuloExiste) {
			throw new NotFoundException(`Artículo de ley con ID "${id}" no encontrado`);
		}

		// Verificar si tiene conceptos de adeudo asociados
		const tieneConceptos = await this.prisma.conceptos_adeudo.count({
			where: { idArticuloLey: id }
		});

		if (tieneConceptos > 0) {
			throw new ConflictException(
				`No se puede eliminar el artículo porque tiene ${tieneConceptos} concepto(s) de adeudo asociado(s). Considere desactivarlo en su lugar.`
			);
		}

		// Soft delete: marcar como inactivo
		return this.prisma.articulos_ley_ingresos.update({
			where: { idArticuloLey: id },
			data: {
				activo: false,
				fechaUltimaActualizacion: new Date()
			},
			select: {
				idArticuloLey: true,
				numeroArticulo: true,
				fraccion: true,
				inciso: true,
				parrafo: true,
				titulo: true,
				activo: true,
				fechaUltimaActualizacion: true
			}
		});
	}
}
