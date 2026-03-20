import { Module } from '@nestjs/common';
import { PatrullasService } from './patrullas.service';
import { PatrullasController } from './patrullas.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [JwtModule.register({})],
  controllers: [PatrullasController],
  providers: [PatrullasService],
  exports: [PatrullasService],
})
export class PatrullasModule {}
