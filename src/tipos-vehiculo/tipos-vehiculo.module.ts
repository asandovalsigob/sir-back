import { Module } from '@nestjs/common';
import { TiposVehiculoService } from './tipos-vehiculo.service';
import { TiposVehiculoController } from './tipos-vehiculo.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [TiposVehiculoController],
  providers: [TiposVehiculoService, PrismaService],
  exports: [TiposVehiculoService],
})
export class TiposVehiculoModule {}
