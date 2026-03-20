import { Module } from '@nestjs/common';
import { DescuentosAplicadosService } from './descuentos-aplicados.service';
import { DescuentosAplicadosController } from './descuentos-aplicados.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [DescuentosAplicadosController],
  providers: [DescuentosAplicadosService, PrismaService],
  exports: [DescuentosAplicadosService],
})
export class DescuentosAplicadosModule {}
