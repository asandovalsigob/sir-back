
import { Module } from '@nestjs/common';
import { MarcasVehiculoService } from './marcas-vehiculo.service';
import { MarcasVehiculoController } from './marcas-vehiculo.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [MarcasVehiculoController],
  providers: [MarcasVehiculoService],
  exports: [MarcasVehiculoService],
})
export class MarcasVehiculoModule {}
