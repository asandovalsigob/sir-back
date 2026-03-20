import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ContribuyentesController } from './contribuyentes.controller';
import { ContribuyentesService } from './contribuyentes.service';

@Module({
  imports: [JwtModule.register({})],
  controllers: [ContribuyentesController],
  providers: [ContribuyentesService],
  exports: [ContribuyentesService],
})
export class ContribuyentesModule {}