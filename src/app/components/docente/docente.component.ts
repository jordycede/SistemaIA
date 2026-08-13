import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-docente',
  templateUrl: './docente.component.html',
  styleUrls: ['./docente.component.css'],
  standalone: false
})
export class DocenteComponent implements OnInit {
  nombre: string = '';
  departamento: string = '';
  fechaActual: string = '';
  isSidebarOpen: boolean = false;
  docenteId: string = '';

  // ✅ Estadísticas para los badges
  totalEstudiantes: number = 0;
  totalTareas: number = 0;
  entregasPendientes: number = 0;
  notificaciones: number = 0;

  constructor(
    private auth: AuthService,
    private api: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    const usuario = this.auth.getUser();
    if (!usuario || usuario.rol !== 'docente') {
      this.router.navigate(['/login']);
      return;
    }
    this.nombre = usuario.nombre;
    this.departamento = usuario.departamentoId?.nombre || 'Sin departamento';
    this.docenteId = usuario.id;

    this.fechaActual = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // ✅ Cargar estadísticas para los badges
    this.cargarEstadisticas();
  }

  // ✅ Cargar estadísticas reales del docente
  cargarEstadisticas() {
    // 1. Obtener estudiantes del docente
    this.api.getEstudiantes().subscribe({
      next: (estudiantes) => {
        const estudiantesDocente = estudiantes.filter(
          (e: any) => e.docenteId?._id === this.docenteId || e.docenteId === this.docenteId
        );
        this.totalEstudiantes = estudiantesDocente.length;
        this.actualizarNotificaciones();
      },
      error: (error) => console.error('Error cargando estudiantes:', error)
    });

    // 2. Obtener tareas del docente
    this.api.getTareasDocente().subscribe({
      next: (tareas) => {
        const tareasDocente = tareas.filter(
          (t: any) => t.docenteId?._id === this.docenteId || t.docenteId === this.docenteId
        );
        this.totalTareas = tareasDocente.filter((t: any) => t.activa === true).length;
        this.actualizarNotificaciones();
      },
      error: (error) => console.error('Error cargando tareas:', error)
    });

    // 3. Obtener entregas pendientes
    this.api.getEstudiantes().subscribe({
      next: (estudiantes) => {
        const estudiantesDocente = estudiantes.filter(
          (e: any) => e.docenteId?._id === this.docenteId || e.docenteId === this.docenteId
        );
        const estudiantesIds = estudiantesDocente.map((e: any) => e._id);

        this.api.getTareasDocente().subscribe({
          next: (tareas) => {
            const tareasDocente = tareas.filter(
              (t: any) => (t.docenteId?._id === this.docenteId || t.docenteId === this.docenteId) && t.activa === true
            );

            let pendientes = 0;
            let contador = 0;

            if (tareasDocente.length === 0) {
              this.entregasPendientes = 0;
              this.actualizarNotificaciones();
              return;
            }

            for (const tarea of tareasDocente) {
              this.api.getEntregasByTarea(tarea._id).subscribe({
                next: (entregas) => {
                  const estudiantesEntregaron = entregas.map((e: any) => e.estudianteId?._id || e.estudianteId);
                  const noEntregaron = estudiantesIds.filter(
                    (id: string) => !estudiantesEntregaron.includes(id)
                  );
                  pendientes += noEntregaron.length;
                  contador++;

                  if (contador === tareasDocente.length) {
                    this.entregasPendientes = pendientes;
                    this.actualizarNotificaciones();
                  }
                },
                error: (error) => {
                  console.error('Error cargando entregas:', error);
                  contador++;
                  if (contador === tareasDocente.length) {
                    this.entregasPendientes = pendientes;
                    this.actualizarNotificaciones();
                  }
                }
              });
            }
          },
          error: (error) => console.error('Error cargando tareas:', error)
        });
      },
      error: (error) => console.error('Error cargando estudiantes:', error)
    });
  }

  // ✅ Actualizar contador de notificaciones
  actualizarNotificaciones() {
    this.notificaciones = this.totalEstudiantes + this.totalTareas + this.entregasPendientes;
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
    if (this.isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  closeSidebar() {
    this.isSidebarOpen = false;
    document.body.style.overflow = '';
  }

  logout() {
    this.auth.logout();
  }
}
