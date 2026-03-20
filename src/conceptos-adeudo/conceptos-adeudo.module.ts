
import { Module } from '@nestjs/common';
import { ConceptosAdeudoService } from './conceptos-adeudo.service';
import { ConceptosAdeudoController } from './conceptos-adeudo.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [ConceptosAdeudoController],
  providers: [ConceptosAdeudoService],
  exports: [ConceptosAdeudoService],
})
export class ConceptosAdeudoModule {}
