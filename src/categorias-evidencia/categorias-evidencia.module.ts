import { Module } from '@nestjs/common';
import { CategoriasEvidenciaService } from './categorias-evidencia.service';
import { CategoriasEvidenciaController } from './categorias-evidencia.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [CategoriasEvidenciaController],
  providers: [CategoriasEvidenciaService],
  exports: [CategoriasEvidenciaService],
})
export class CategoriasEvidenciaModule {}
