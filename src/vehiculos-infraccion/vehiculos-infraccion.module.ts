import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { VehiculosInfraccionController } from './vehiculos-infraccion.controller';
import { VehiculosInfraccionService } from './vehiculos-infraccion.service';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Module({
  imports: [JwtModule.register({})],
  controllers: [VehiculosInfraccionController],
  providers: [VehiculosInfraccionService, JwtAuthGuard],
  exports: [VehiculosInfraccionService],
})
export class VehiculosInfraccionModule {}
