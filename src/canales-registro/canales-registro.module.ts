import { Module } from '@nestjs/common';
import { CanalesRegistroService } from './canales-registro.service';
import { CanalesRegistroController } from './canales-registro.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'defaultSecret',
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [CanalesRegistroController],
  providers: [CanalesRegistroService],
  exports: [CanalesRegistroService],
})
export class CanalesRegistroModule {}
