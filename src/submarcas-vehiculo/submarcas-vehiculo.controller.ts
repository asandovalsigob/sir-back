import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { SubmarcasVehiculoService } from './submarcas-vehiculo.service';
import { CreateSubmarcaVehiculoDto } from './dto/create-submarca-vehiculo.dto';
import { UpdateSubmarcaVehiculoDto } from './dto/update-submarca-vehiculo.dto';

@Controller('submarcas-vehiculo')
export class SubmarcasVehiculoController {
	constructor(private readonly service: SubmarcasVehiculoService) {}

	@Post()
	create(@Body() dto: CreateSubmarcaVehiculoDto) {
		return this.service.create(dto);
	}

	@Get()
	findAll() {
		return this.service.findAll();
	}

	@Get(':id')
	findOne(@Param('id', ParseIntPipe) id: number) {
		return this.service.findOne(id);
	}

	@Patch(':id')
	update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSubmarcaVehiculoDto) {
		return this.service.update(id, dto);
	}

	@Delete(':id')
	remove(@Param('id', ParseIntPipe) id: number) {
		return this.service.remove(id);
	}
}
