import { Module } from '@nestjs/common';
import { EvidenciasInfraccionService } from './evidencias-infraccion.service';
import { EvidenciasInfraccionController } from './evidencias-infraccion.controller';
import { StorageModule } from '../storage/storage.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [StorageModule, AuthModule],
  controllers: [EvidenciasInfraccionController],
  providers: [EvidenciasInfraccionService],
})
export class EvidenciasInfraccionModule {}
