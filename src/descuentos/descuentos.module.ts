import { Module } from '@nestjs/common';
import { DescuentosService } from './descuentos.service';
import { DescuentosController } from './descuentos.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [DescuentosController],
  providers: [DescuentosService, PrismaService],
  exports: [DescuentosService],
})
export class DescuentosModule {}
