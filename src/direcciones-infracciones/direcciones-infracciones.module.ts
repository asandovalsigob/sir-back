import { Module } from '@nestjs/common';
import { DireccionesInfraccionesService } from './direcciones-infracciones.service';
import { DireccionesInfraccionesController } from './direcciones-infracciones.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'defaultSecret',
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [DireccionesInfraccionesController],
  providers: [DireccionesInfraccionesService],
  exports: [DireccionesInfraccionesService],
})
export class DireccionesInfraccionesModule {}
