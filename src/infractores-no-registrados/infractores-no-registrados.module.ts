import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { InfractoresNoRegistradosController } from './infractores-no-registrados.controller';
import { InfractoresNoRegistradosService } from './infractores-no-registrados.service';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Module({
  imports: [JwtModule.register({})],
  controllers: [InfractoresNoRegistradosController],
  providers: [InfractoresNoRegistradosService, JwtAuthGuard],
  exports: [InfractoresNoRegistradosService],
})
export class InfractoresNoRegistradosModule {}
