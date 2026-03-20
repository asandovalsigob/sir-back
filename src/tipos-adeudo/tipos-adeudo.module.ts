import { Module } from '@nestjs/common';
import { TiposAdeudoService } from './tipos-adeudo.service';
import { TiposAdeudoController } from './tipos-adeudo.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
	imports: [AuthModule],
	controllers: [TiposAdeudoController],
	providers: [TiposAdeudoService],
})
export class TiposAdeudoModule {}
