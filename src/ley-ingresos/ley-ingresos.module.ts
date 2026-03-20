import { Module } from '@nestjs/common';
import { LeyIngresosService } from './ley-ingresos.service.js';
import { LeyIngresosController } from './ley-ingresos.controller.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [LeyIngresosController],
  providers: [LeyIngresosService],
  exports: [LeyIngresosService],
})
export class LeyIngresosModule {}
