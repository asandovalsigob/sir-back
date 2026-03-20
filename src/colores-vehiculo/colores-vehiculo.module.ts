import { Module } from '@nestjs/common';
import { ColoresVehiculoService } from './colores-vehiculo.service';
import { ColoresVehiculoController } from './colores-vehiculo.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [JwtModule],
  controllers: [ColoresVehiculoController],
  providers: [ColoresVehiculoService],
  exports: [ColoresVehiculoService],
})
export class ColoresVehiculoModule {}
