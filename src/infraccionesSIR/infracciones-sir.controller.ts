import {
  Controller,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
  BadRequestException,
} from '@nestjs/common';
import { InfraccionesSIRService } from './infracciones-sir.service';
import { InfraccionTransactionDto } from './dto/infraccion-transaction.dto';
import { RegistroIngresoDto } from './dto/registro-ingreso.dto';

@Controller('recaudacion/infracciones-sir')
export class InfraccionesSIRController {
  constructor(
    private readonly infraccionesSIRService: InfraccionesSIRService,
  ) { }

  @Post('registro_app')
  async registrarInfraccion(@Body() data: any) {
    return await this.infraccionesSIRService.registrarInfraccion(data);
  }

  @Post('registro_app_demo')
  async registrarInfraccionDemo(@Body() data: any) {
    return await this.infraccionesSIRService.registrarInfraccionDemo(data);
  }

  @Post('impactar_cobro')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async impactoCobros(@Body() data: InfraccionTransactionDto) {
    console.log('✅ JSON recibido y validado');
    const resp = await this.infraccionesSIRService.impactarPagos(data);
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

  @Post('registrar-ingreso')
  async registrarIngreso(@Body() data: RegistroIngresoDto) {
    return await this.infraccionesSIRService.registrarIngresoYActualizarInfraccion(data);
  }
}