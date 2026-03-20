import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, ParseBoolPipe, ParseIntPipe } from '@nestjs/common';
import { ArticulosLeyIngresosService } from './articulos-ley-ingresos.service';
import { CreateArticulosLeyIngresosDto } from './dto/create-articulos-ley-ingresos.dto';
import { UpdateArticulosLeyIngresosDto } from './dto/update-articulos-ley-ingresos.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller('articulos-ley-ingresos')
@UseGuards(JwtAuthGuard)
export class ArticulosLeyIngresosController {
	constructor(private readonly service: ArticulosLeyIngresosService) {}

	@Post()
	create(@Body() dto: CreateArticulosLeyIngresosDto) {
		return this.service.create(dto);
	}

	@Get()
	findAll(@Query('incluirInactivos', new ParseBoolPipe({ optional: true })) incluirInactivos?: boolean) {
		return this.service.findAll(incluirInactivos);
	}

	@Get(':id')
	findOne(@Param('id', ParseIntPipe) id: number) {
		return this.service.findOne(id);
	}

	@Patch(':id')
	update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateArticulosLeyIngresosDto) {
		return this.service.update(id, dto);
	}

	@Delete(':id')
	remove(@Param('id', ParseIntPipe) id: number) {
		return this.service.remove(id);
	}
}
