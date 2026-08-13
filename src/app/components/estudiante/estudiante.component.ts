import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-estudiante',
  templateUrl: './estudiante.component.html',
  styleUrls: ['./estudiante.component.css'],
  standalone: false
})
export class EstudianteComponent implements OnInit {
  nombre: string = '';
  asignatura: string = '';
  fechaActual: string = '';
  isSidebarOpen: boolean = false;
  estudianteId: string = '';

  // ✅ Estadísticas para los badges
  totalTareas: number = 0;
  tareasPendientes: number = 0;
  entregasRealizadas: number = 0;
  notificaciones: number = 0;

  constructor(
    private auth: AuthService,
    private api: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    const usuario = this.auth.getUser();
    if (!usuario || usuario.rol !== 'estudiante') {
      this.router.navigate(['/login']);
      return;
    }
    this.nombre = usuario.nombre;
    this.asignatura = usuario.asignaturaId?.nombre || 'Sin asignatura';
    this.estudianteId = usuario.id;

    this.fechaActual = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // ✅ Cargar estadísticas para los badges
    this.cargarEstadisticas();
  }

  // ✅ Cargar estadísticas reales del estudiante
  cargarEstadisticas() {
    // 1. Obtener tareas del estudiante
    this.api.getTareasEstudiante(this.estudianteId).subscribe({
      next: (tareas) => {
        // Solo tareas activas
        const tareasActivas = tareas.filter((t: any) => t.activa === true);
        this.totalTareas = tareasActivas.length;

        // 2. Obtener entregas del estudiante
        this.api.getResultados(this.estudianteId).subscribe({
          next: (entregas) => {
            // Entregas realizadas (con o sin nota)
            this.entregasRealizadas = entregas.length;

            // Tareas pendientes = tareas activas - entregas realizadas
            const tareasIdsConEntrega = entregas.map((e: any) => e.tareaId?._id || e.tareaId);
            this.tareasPendientes = tareasActivas.filter(
              (t: any) => !tareasIdsConEntrega.includes(t._id) && !this.isVencida(t.fechaLimite)
            ).length;

            this.actualizarNotificaciones();
          },
          error: (error) => {
            console.error('Error cargando entregas:', error);
            this.actualizarNotificaciones();
          }
        });
      },
      error: (error) => {
        console.error('Error cargando tareas:', error);
        this.actualizarNotificaciones();
      }
    });
  }

  // ✅ Actualizar contador de notificaciones
  actualizarNotificaciones() {
    this.notificaciones = this.totalTareas + this.tareasPendientes + this.entregasRealizadas;
  }

  // ✅ Verificar si la tarea está vencida
  isVencida(fechaLimite: string): boolean {
    if (!fechaLimite) return false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fecha = new Date(fechaLimite);
    fecha.setHours(0, 0, 0, 0);
    return fecha < hoy;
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
