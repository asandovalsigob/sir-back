import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { InfraccionesController } from './infracciones.controller';
import { InfraccionesService } from './infracciones.service';
import { LogActividadesModule } from '../log-actividades';

@Module({
  imports: [
    JwtModule.register({}),
    LogActividadesModule,
  ],
  controllers: [InfraccionesController],
  providers: [InfraccionesService],
  exports: [InfraccionesService],
})
export class InfraccionesModule {}