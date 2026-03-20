import {
  Controller,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
  BadRequestException,
} from '@nestjs/common';
import { InfraccionesOaxacaService } from './infracciones-oaxaca.service';
import { InfraccionTransactionDto } from './dto/infraccion-transaction.dto';
import { RegistroIngresoDto } from './dto/registro-ingreso.dto';

@Controller('recaudacion/infracciones-oaxaca')
export class InfraccionesOaxacaController {
  constructor(
    private readonly infraccionesOaxacaService: InfraccionesOaxacaService,
  ) { }

  // ==========================================
  // ENDPOINTS DE PRODUCCIÓN
  // ==========================================

  @Post('prod/registro_app')
  async registrarInfraccionProd(@Body() data: any) {
    return await this.infraccionesOaxacaService.registrarInfraccion(data, false);
  }

  @Post('prod/registro_app_demo')
  async registrarInfraccionDemoProd(@Body() data: any) {
    return await this.infraccionesOaxacaService.registrarInfraccionDemo(data, false);
  }

  @Post('prod/impactar_cobro')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async impactoCobrosProd(@Body() data: InfraccionTransactionDto) {
    console.log('✅ JSON recibido y validado (PROD)');
    const resp = await this.infraccionesOaxacaService.impactarPagos(data, false);
    console.log(resp);

    if (resp[0]?.error === true) {
      // Esto lanza un error 400 y detiene la ejecución
      throw new BadRequestException({
        status: 'error',
        data: resp,
      });
    }

    return {
      status: 'ok',
      data: resp,
    };
  }

  @Post('prod/registrar-ingreso')
  async registrarIngresoProd(@Body() data: RegistroIngresoDto) {
    return await this.infraccionesOaxacaService.registrarIngresoYActualizarInfraccion(data, false);
  }

  // ==========================================
  // ENDPOINTS DE DESARROLLO
  // ==========================================

  @Post('dev/registro_app')
  async registrarInfraccionDev(@Body() data: any) {
    return await this.infraccionesOaxacaService.registrarInfraccion(data, true);
  }

  @Post('dev/registro_app_demo')
  async registrarInfraccionDemoDev(@Body() data: any) {
    return await this.infraccionesOaxacaService.registrarInfraccionDemo(data, true);
  }

  @Post('dev/impactar_cobro')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async impactoCobrosDev(@Body() data: InfraccionTransactionDto) {
    console.log('✅ JSON recibido y validado (DEV)');
    const resp = await this.infraccionesOaxacaService.impactarPagos(data, true);
    console.log(resp);

    if (resp[0]?.error === true) {
      // Esto lanza un error 400 y detiene la ejecución
      throw new BadRequestException({
        status: 'error',
        data: resp,
      });
    }

    return {
      status: 'ok',
      data: resp,
    };
  }

  @Post('dev/registrar-ingreso')
  async registrarIngresoDev(@Body() data: RegistroIngresoDto) {
    return await this.infraccionesOaxacaService.registrarIngresoYActualizarInfraccion(data, true);
  }
}
