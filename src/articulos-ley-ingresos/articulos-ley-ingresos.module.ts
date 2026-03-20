import { Module } from '@nestjs/common';
import { ArticulosLeyIngresosService } from './articulos-ley-ingresos.service';
import { ArticulosLeyIngresosController } from './articulos-ley-ingresos.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
	imports: [AuthModule],
	controllers: [ArticulosLeyIngresosController],
	providers: [ArticulosLeyIngresosService],
})
export class ArticulosLeyIngresosModule {}
