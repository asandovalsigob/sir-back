import { Module } from '@nestjs/common';
import { EntidadesFederativasService } from './entidades-federativas.service';
import { EntidadesFederativasController } from './entidades-federativas.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [JwtModule],
  controllers: [EntidadesFederativasController],
  providers: [EntidadesFederativasService],
  exports: [EntidadesFederativasService],
})
export class EntidadesFederativasModule {}
