import { Module } from '@nestjs/common';
import { FundamentosLegalesService } from './fundamentos-legales.service';
import { FundamentosLegalesController } from './fundamentos-legales.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
	imports: [AuthModule],
	controllers: [FundamentosLegalesController],
	providers: [FundamentosLegalesService],
})
export class FundamentosLegalesModule {}
