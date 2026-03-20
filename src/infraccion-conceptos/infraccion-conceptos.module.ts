import { Module } from '@nestjs/common';
import { InfraccionConceptosService } from './infraccion-conceptos.service';
import { InfraccionConceptosController } from './infraccion-conceptos.controller';

@Module({
  controllers: [InfraccionConceptosController],
  providers: [InfraccionConceptosService],
})
export class InfraccionConceptosModule {}
