import { Module } from '@nestjs/common';
import { SubmarcasVehiculoService } from './submarcas-vehiculo.service';
import { SubmarcasVehiculoController } from './submarcas-vehiculo.controller';

@Module({
	controllers: [SubmarcasVehiculoController],
	providers: [SubmarcasVehiculoService],
})
export class SubmarcasVehiculoModule {}
