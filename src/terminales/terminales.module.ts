import { Module } from '@nestjs/common';
import { TerminalesService } from './terminales.service';
import { TerminalesController } from './terminales.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [TerminalesController],
  providers: [TerminalesService],
  exports: [TerminalesService],
})
export class TerminalesModule {}
