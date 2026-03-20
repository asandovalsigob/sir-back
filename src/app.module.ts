import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma.module';
import { AuthModule } from './auth/auth.module';
import { EmpresasModule } from './empresas/empresas.module';
import { RolesModule } from './roles/roles.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { AccionesModule } from './acciones/acciones.module';
import { ModulosModule } from './modulos/modulos.module';
import { HorariosModule } from './horarios/horarios.module';
import { PermisosModule } from './permisos/permisos.module';
import { InfraccionesSIRModule } from './infraccionesSIR/infracciones-sir.module';
import { InfraccionesOaxacaModule } from './infracciones-oaxaca/infracciones-oaxaca.module';
import { InfraccionesModule } from './infracciones/infracciones.module';
import { ContribuyentesModule } from './contribuyentes/contribuyentes.module';
import { TiposInfraccionModule } from './tipos-infraccion/tipos-infraccion.module';
import { InfractoresNoRegistradosModule } from './infractores-no-registrados/infractores-no-registrados.module';
import { VehiculosInfraccionModule } from './vehiculos-infraccion/vehiculos-infraccion.module';
import { DireccionesInfraccionesModule } from './direcciones-infracciones/direcciones-infracciones.module';
import { CanalesRegistroModule } from './canales-registro/canales-registro.module';
import { TerminalesModule } from './terminales/terminales.module';
import { OficialesModule } from './oficiales/oficiales.module';
import { PatrullasModule } from './patrullas/patrullas.module';
import { GruasModule } from './gruas/gruas.module';
import { ColoresVehiculoModule } from './colores-vehiculo/colores-vehiculo.module';
import { ClasificacionLicenciaModule } from './clasificacion-licencia/clasificacion-licencia.module';
import { EntidadesFederativasModule } from './entidades-federativas/entidades-federativas.module';
import { MarcasVehiculoModule } from './marcas-vehiculo/marcas-vehiculo.module';
import { ModelosVehiculoModule } from './modelos-vehiculo/modelos-vehiculo.module';
import { ObjetosRetiroModule } from './objetos-retiro/objetos-retiro.module';
import { AniosVehiculoModule } from './anios-vehiculo/anios-vehiculo.module';
import { ConceptosAdeudoModule } from './conceptos-adeudo/conceptos-adeudo.module';
import { InfraccionConceptosModule } from './infraccion-conceptos/infraccion-conceptos.module';
import { EstadosAdeudoModule } from './estados-adeudo/estados-adeudo.module';
import { SubmarcasVehiculoModule } from './submarcas-vehiculo/submarcas-vehiculo.module';
import { TiposAdeudoModule } from './tipos-adeudo/tipos-adeudo.module';
import { ArticulosLeyIngresosModule } from './articulos-ley-ingresos/articulos-ley-ingresos.module';
import { FundamentosLegalesModule } from './fundamentos-legales/fundamentos-legales.module';
import { ValoresUmaModule } from './valores-uma/valores-uma.module';
import { YardasModule } from './yardas/yardas.module';
import { LeyIngresosModule } from './ley-ingresos/ley-ingresos.module';
import { EvidenciasInfraccionModule } from './evidencias-infraccion/evidencias-infraccion.module';
import { CategoriasEvidenciaModule } from './categorias-evidencia/categorias-evidencia.module';
import { RetirosModule } from './retiros/retiros.module';
import { StorageModule } from './storage/storage.module';
import { AssistantModule } from './assistant/assistant.module';
import { CajasModule } from './cajas/cajas.module';
import { MetodosPagoModule } from './metodos-pago/metodos-pago.module';
import { DescuentosModule } from './descuentos/descuentos.module';
import { TipoAdeudoDescuentoModule } from './tipo-adeudo-descuento/tipo-adeudo-descuento.module';
import { ConceptoDescuentoModule } from './concepto-descuento/concepto-descuento.module';
import { PagosModule } from './pagos/pagos.module';
import { DetallesPagoModule } from './detalles-pago/detalles-pago.module';
import { DescuentosAplicadosModule } from './descuentos-aplicados/descuentos-aplicados.module';
import { CommonModule } from './common/common.module';
import { EstadosModule } from './estados/estados.module';
import { UsosVehiculoModule } from './usos-vehiculo/usos-vehiculo.module';
import { TiposVehiculoModule } from './tipos-vehiculo/tipos-vehiculo.module';
import { LogActividadesModule } from './log-actividades/log-actividades.module';
import { EstadosRetiroModule } from './estados-retiro/estados-retiro.module';

@Module({
  imports: [
    PrismaModule,
    CommonModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    AuthModule,
    EmpresasModule,
    RolesModule,
    UsuariosModule,
    AccionesModule,
    ModulosModule,
    HorariosModule,
    PermisosModule,
    InfraccionesSIRModule,
    InfraccionesOaxacaModule,
    InfraccionesModule,
    ContribuyentesModule,
    TiposInfraccionModule,
    InfractoresNoRegistradosModule,
    VehiculosInfraccionModule,
    DireccionesInfraccionesModule,
    CanalesRegistroModule,
    TerminalesModule,
    OficialesModule,
    PatrullasModule,
    GruasModule,
    ColoresVehiculoModule,
    ClasificacionLicenciaModule,
    EntidadesFederativasModule,
    MarcasVehiculoModule,
    ModelosVehiculoModule,
    ObjetosRetiroModule,
    AniosVehiculoModule,
    ConceptosAdeudoModule,
    InfraccionConceptosModule,
    EstadosAdeudoModule,
    SubmarcasVehiculoModule,
    TiposAdeudoModule,
    ArticulosLeyIngresosModule,
    FundamentosLegalesModule,
    ValoresUmaModule,
    YardasModule,
    LeyIngresosModule,
    EvidenciasInfraccionModule,
    CategoriasEvidenciaModule,
    RetirosModule,
    StorageModule,
    AssistantModule,
    CajasModule,
    MetodosPagoModule,
    DescuentosModule,
    TipoAdeudoDescuentoModule,
    ConceptoDescuentoModule,
    PagosModule,
    DetallesPagoModule,
    DescuentosAplicadosModule,
    EstadosModule,
    UsosVehiculoModule,
    TiposVehiculoModule,
    LogActividadesModule,
    EstadosRetiroModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
