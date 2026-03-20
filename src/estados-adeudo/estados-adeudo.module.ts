import { Module } from '@nestjs/common';
import { EstadosAdeudoService } from './estados-adeudo.service.js';
import { EstadosAdeudoController } from './estados-adeudo.controller.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [EstadosAdeudoController],
  providers: [EstadosAdeudoService],
  exports: [EstadosAdeudoService],
})
export class EstadosAdeudoModule {}
