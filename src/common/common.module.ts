import { Module, Global } from '@nestjs/common';
import { ShortIdService } from './services/short-id.service';
import { CodigoGeneratorService } from './services/codigo-generator.service';

@Global()
@Module({
  providers: [ShortIdService, CodigoGeneratorService],
  exports: [ShortIdService, CodigoGeneratorService],
})
export class CommonModule {}
