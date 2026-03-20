import { Module } from '@nestjs/common';
import { TipoAdeudoDescuentoService } from './tipo-adeudo-descuento.service';
import { TipoAdeudoDescuentoController } from './tipo-adeudo-descuento.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [TipoAdeudoDescuentoController],
  providers: [TipoAdeudoDescuentoService, PrismaService],
  exports: [TipoAdeudoDescuentoService],
})
export class TipoAdeudoDescuentoModule {}
