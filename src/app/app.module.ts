import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { AdminComponent } from './components/admin/admin.component';
import { DepartamentosComponent } from './components/admin/departamentos/departamentos.component';
import { AsignaturasComponent } from './components/admin/asignaturas/asignaturas.component';
import { DocentesComponent } from './components/admin/docentes/docentes.component';
import { DocenteComponent } from './components/docente/docente.component';
import { DashboardComponent } from './components/docente/dashboard/dashboard.component';
import { EstudiantesComponent } from './components/docente/estudiantes/estudiantes.component';
import { TareasComponent } from './components/docente/tareas/tareas.component';
import { CalificacionesComponent } from './components/docente/calificaciones/calificaciones.component';
import { EstudianteComponent } from './components/estudiante/estudiante.component';
import { DashboardEstuComponent } from './components/estudiante/dashboard/dashboard-estu.component';
import { TareasEstuComponent } from './components/estudiante/tareas/tareas-estu.component';
import { EntregarComponent } from './components/estudiante/entregar/entregar.component';
import { ResultadosComponent } from './components/estudiante/resultados/resultados.component';
import { ConfiguracionComponent } from './components/docente/configuracion/configuracion.component';
import { ConfiguracionSistemaComponent } from './components/admin/configuracion-sistema/configuracion-sistema.component';


@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    AdminComponent,
    DepartamentosComponent,
    AsignaturasComponent,
    DocentesComponent,
    DocenteComponent,
    DashboardComponent,
    EstudiantesComponent,
    TareasComponent,
    CalificacionesComponent,
    EstudianteComponent,
    DashboardEstuComponent,
    TareasEstuComponent,
    EntregarComponent,
    ResultadosComponent,
    ConfiguracionComponent,
    ConfiguracionSistemaComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule
  ],
  providers: [],  // ← VACÍO (sin provideClientHydration)
  bootstrap: [AppComponent]
})
export class AppModule { }
