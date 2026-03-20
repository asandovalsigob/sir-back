import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { EstadosRetiroService } from './estados-retiro.service';
import { EstadosRetiroController } from './estados-retiro.controller';
import { PrismaService } from '../prisma.service';

@Module({
  imports: [JwtModule],
  controllers: [EstadosRetiroController],
  providers: [EstadosRetiroService, PrismaService],
  exports: [EstadosRetiroService],
})
export class EstadosRetiroModule {}

