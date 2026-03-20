import { Module } from '@nestjs/common';
import { OficialesService } from './oficiales.service';
import { OficialesController } from './oficiales.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [JwtModule.register({})],
  controllers: [OficialesController],
  providers: [OficialesService],
  exports: [OficialesService],
})
export class OficialesModule {}
