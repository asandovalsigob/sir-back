import { Module } from '@nestjs/common';
import { DetallesPagoService } from './detalles-pago.service';
import { DetallesPagoController } from './detalles-pago.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [DetallesPagoController],
  providers: [DetallesPagoService, PrismaService],
  exports: [DetallesPagoService],
})
export class DetallesPagoModule {}
