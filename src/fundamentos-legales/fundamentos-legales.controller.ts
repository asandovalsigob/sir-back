import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, ParseBoolPipe, ParseIntPipe } from '@nestjs/common';
import { FundamentosLegalesService } from './fundamentos-legales.service';
import { CreateFundamentosLegalesDto } from './dto/create-fundamentos-legales.dto';
import { UpdateFundamentosLegalesDto } from './dto/update-fundamentos-legales.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller('fundamentos-legales')
@UseGuards(JwtAuthGuard)
export class FundamentosLegalesController {
	constructor(private readonly service: FundamentosLegalesService) {}

	@Post()
	create(@Body() dto: CreateFundamentosLegalesDto) {
		return this.service.create(dto);
	}

	@Get()
	findAll(@Query('incluirInactivos', new ParseBoolPipe({ optional: true })) incluirInactivos?: boolean) {
		return this.service.findAll(incluirInactivos);
	}

	@Get('tipo/:tipo')
	findByTipo(
		@Param('tipo') tipo: string,
		@Query('incluirInactivos', new ParseBoolPipe({ optional: true })) incluirInactivos?: boolean
	) {
		return this.service.findByTipo(tipo, incluirInactivos);
	}

	@Get(':id')
	findOne(@Param('id', ParseIntPipe) id: number) {
		return this.service.findOne(id);
	}

	@Patch(':id')
	update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFundamentosLegalesDto) {
		return this.service.update(id, dto);
	}

	@Delete(':id')
	remove(@Param('id', ParseIntPipe) id: number) {
		return this.service.remove(id);
	}
}
