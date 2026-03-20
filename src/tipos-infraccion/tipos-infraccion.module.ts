import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TiposInfraccionController } from './tipos-infraccion.controller';
import { TiposInfraccionService } from './tipos-infraccion.service';

@Module({
  imports: [JwtModule.register({})],
  controllers: [TiposInfraccionController],
  providers: [TiposInfraccionService],
  exports: [TiposInfraccionService],
})
export class TiposInfraccionModule {}