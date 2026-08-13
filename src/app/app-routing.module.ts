import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// ========== COMPONENTES ==========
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
import { ConfiguracionComponent } from './components/docente/configuracion/configuracion.component'; // <-- NUEVO
import { EstudianteComponent } from './components/estudiante/estudiante.component';
import { DashboardEstuComponent } from './components/estudiante/dashboard/dashboard-estu.component';
import { TareasEstuComponent } from './components/estudiante/tareas/tareas-estu.component';
import { EntregarComponent } from './components/estudiante/entregar/entregar.component';
import { ResultadosComponent } from './components/estudiante/resultados/resultados.component';
import { ConfiguracionSistemaComponent } from './components/admin/configuracion-sistema/configuracion-sistema.component'; // <-- NUEVO



const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'admin',
    component: AdminComponent,
    children: [
      { path: '', redirectTo: 'departamentos', pathMatch: 'full' },
      { path: 'departamentos', component: DepartamentosComponent },
      { path: 'asignaturas', component: AsignaturasComponent },
      { path: 'docentes', component: DocentesComponent },
      { path: 'configuracion', component: ConfiguracionSistemaComponent }

    ]
  },
  {
    path: 'docente',
    component: DocenteComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'estudiantes', component: EstudiantesComponent },
      { path: 'tareas', component: TareasComponent },
      { path: 'calificaciones', component: CalificacionesComponent },
      { path: 'configuracion', component: ConfiguracionComponent } // <-- NUEVO
    ]
  },
  {
    path: 'estudiante',
    component: EstudianteComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardEstuComponent },
      { path: 'tareas', component: TareasEstuComponent },
      { path: 'entregar/:id', component: EntregarComponent },
      { path: 'resultados', component: ResultadosComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
