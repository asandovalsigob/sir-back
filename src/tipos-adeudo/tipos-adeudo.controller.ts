import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, ParseBoolPipe, ParseIntPipe } from '@nestjs/common';
import { TiposAdeudoService } from './tipos-adeudo.service';
import { CreateTipoAdeudoDto } from './dto/create-tipo-adeudo.dto';
import { UpdateTipoAdeudoDto } from './dto/update-tipo-adeudo.dto';
import { FiltrarTiposAdeudoDto } from './dto/filtrar-tipos-adeudo.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller('tipos-adeudo')
@UseGuards(JwtAuthGuard)
export class TiposAdeudoController {
	constructor(private readonly service: TiposAdeudoService) { }

	@Post()
	create(@Body() dto: CreateTipoAdeudoDto) {
		return this.service.create(dto);
	}

	@Get()
	findAll(@Query() filtros: FiltrarTiposAdeudoDto) {
		return this.service.findAll(filtros);
	}

	@Get(':id')
	findOne(@Param('id', ParseIntPipe) id: number) {
		return this.service.findOne(id);
	}

	@Patch(':id')
	update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTipoAdeudoDto) {
		return this.service.update(id, dto);
	}

	@Delete(':id')
	remove(@Param('id', ParseIntPipe) id: number) {
		return this.service.remove(id);
	}
}
