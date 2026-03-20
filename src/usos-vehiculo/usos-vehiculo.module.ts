import { Module } from '@nestjs/common';
import { UsosVehiculoService } from './usos-vehiculo.service';
import { UsosVehiculoController } from './usos-vehiculo.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [UsosVehiculoController],
  providers: [UsosVehiculoService, PrismaService],
  exports: [UsosVehiculoService],
})
export class UsosVehiculoModule {}
