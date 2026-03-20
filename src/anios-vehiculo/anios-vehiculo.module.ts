
import { Module } from '@nestjs/common';
import { AniosVehiculoService } from './anios-vehiculo.service';
import { AniosVehiculoController } from './anios-vehiculo.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [AniosVehiculoController],
  providers: [AniosVehiculoService],
  exports: [AniosVehiculoService],
})
export class AniosVehiculoModule {}
