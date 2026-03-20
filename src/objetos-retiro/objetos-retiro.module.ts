
import { Module } from '@nestjs/common';
import { ObjetosRetiroService } from './objetos-retiro.service';
import { ObjetosRetiroController } from './objetos-retiro.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [ObjetosRetiroController],
  providers: [ObjetosRetiroService],
  exports: [ObjetosRetiroService],
})
export class ObjetosRetiroModule {}
