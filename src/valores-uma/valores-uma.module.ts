import { Module } from '@nestjs/common';
import { ValoresUmaService } from './valores-uma.service';
import { ValoresUmaController } from './valores-uma.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
	imports: [AuthModule],
	controllers: [ValoresUmaController],
	providers: [ValoresUmaService],
})
export class ValoresUmaModule {}
