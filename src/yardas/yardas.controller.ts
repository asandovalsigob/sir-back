import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { YardasService } from './yardas.service';
import { CreateYardasDto } from './dto/create-yardas.dto';
import { UpdateYardasDto } from './dto/update-yardas.dto';

@Controller('yardas')
export class YardasController {
	constructor(private readonly service: YardasService) {}

	@Post()
	create(@Body() dto: CreateYardasDto) {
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
	update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateYardasDto) {
		return this.service.update(id, dto);
	}

	@Delete(':id')
	remove(@Param('id', ParseIntPipe) id: number) {
		return this.service.remove(id);
	}
}
