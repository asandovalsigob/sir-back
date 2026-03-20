import { Module } from '@nestjs/common';
import { CajasService } from './cajas.service';
import { CajasController } from './cajas.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [CajasController],
  providers: [CajasService, PrismaService],
  exports: [CajasService],
})
export class CajasModule {}
