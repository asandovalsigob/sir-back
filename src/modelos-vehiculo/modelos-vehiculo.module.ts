
import { Module } from '@nestjs/common';
import { ModelosVehiculoService } from './modelos-vehiculo.service';
import { ModelosVehiculoController } from './modelos-vehiculo.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [ModelosVehiculoController],
  providers: [ModelosVehiculoService],
  exports: [ModelosVehiculoService],
})
export class ModelosVehiculoModule {}
