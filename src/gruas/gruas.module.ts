import { Module } from '@nestjs/common';
import { GruasService } from './gruas.service';
import { GruasController } from './gruas.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [JwtModule],
  controllers: [GruasController],
  providers: [GruasService],
  exports: [GruasService],
})
export class GruasModule {}
