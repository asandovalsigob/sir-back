import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { InfraccionesSIRController } from './infracciones-sir.controller';
import { InfraccionesSIRService } from './infracciones-sir.service';

@Module({
  imports: [HttpModule],
  controllers: [InfraccionesSIRController],
  providers: [InfraccionesSIRService],
})
export class InfraccionesSIRModule {}
