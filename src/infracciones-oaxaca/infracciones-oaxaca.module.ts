import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { InfraccionesOaxacaController } from './infracciones-oaxaca.controller';
import { InfraccionesOaxacaService } from './infracciones-oaxaca.service';

@Module({
  imports: [HttpModule],
  controllers: [InfraccionesOaxacaController],
  providers: [InfraccionesOaxacaService],
})
export class InfraccionesOaxacaModule {}
