import { Module } from '@nestjs/common';
import { ClasificacionLicenciaService } from './clasificacion-licencia.service';
import { ClasificacionLicenciaController } from './clasificacion-licencia.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [JwtModule],
  controllers: [ClasificacionLicenciaController],
  providers: [ClasificacionLicenciaService],
  exports: [ClasificacionLicenciaService],
})
export class ClasificacionLicenciaModule {}
