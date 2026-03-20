import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ValoresUmaService } from './valores-uma.service';
import { CreateValoresUmaDto } from './dto/create-valores-uma.dto';
import { UpdateValoresUmaDto } from './dto/update-valores-uma.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller('valores-uma')
@UseGuards(JwtAuthGuard)
export class ValoresUmaController {
	constructor(private readonly service: ValoresUmaService) {}

	@Post()
	create(@Body() dto: CreateValoresUmaDto) {
		return this.service.create(dto);
	}

	@Get()
	findAll() {
		return this.service.findAll();
	}

	@Get('vigente')
	findVigente() {
		return this.service.findVigente();
	}

	@Get('anio/:anio')
	findByAnio(@Param('anio', ParseIntPipe) anio: number) {
		return this.service.findByAnio(anio);
	}

	@Get(':id')
	findOne(@Param('id', ParseIntPipe) id: number) {
		return this.service.findOne(id);
	}

	@Patch(':id')
	update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateValoresUmaDto) {
		return this.service.update(id, dto);
	}

	@Delete(':id')
	remove(@Param('id', ParseIntPipe) id: number) {
		return this.service.remove(id);
	}
}
