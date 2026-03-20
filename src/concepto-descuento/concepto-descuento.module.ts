import { Module } from '@nestjs/common';
import { ConceptoDescuentoService } from './concepto-descuento.service';
import { ConceptoDescuentoController } from './concepto-descuento.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [ConceptoDescuentoController],
  providers: [ConceptoDescuentoService, PrismaService],
  exports: [ConceptoDescuentoService],
})
export class ConceptoDescuentoModule {}
