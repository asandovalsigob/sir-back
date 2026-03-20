import { Module } from '@nestjs/common';
import { EstadosService } from './estados.service';
import { EstadosController } from './estados.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [EstadosController],
  providers: [EstadosService, PrismaService],
  exports: [EstadosService],
})
export class EstadosModule {}
