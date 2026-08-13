import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-dashboard-estudiante',
  templateUrl: './dashboard-estu.component.html',
  styleUrls: ['./dashboard-estu.component.css'],
  standalone: false
})
export class DashboardEstuComponent implements OnInit {
  nombre: string = '';
  asignatura: string = '';
  fechaActual: string = '';
  estadisticas = {
    totalTareas: 0,
    entregadas: 0,
    pendientes: 0,
    promedio: 0
  };
  loading: boolean = false;
  estudianteId: string = '';
  tareasPendientes: any[] = []; // ✅ Para el badge de notificaciones

  constructor(
    private auth: AuthService,
    private api: ApiService
  ) {}

  ngOnInit() {
    const usuario = this.auth.getUser();
    if (usuario) {
      this.estudianteId = usuario.id;
      this.nombre = usuario.nombre || 'Estudiante';
      this.asignatura = usuario.asignaturaId?.nombre || 'Sin asignatura';
    }

    this.fechaActual = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    this.cargarEstadisticas();
  }

  cargarEstadisticas() {
    this.loading = true;

    if (!this.estudianteId) {
      this.loading = false;
      return;
    }

    // ✅ Obtener todas las tareas del estudiante
    this.api.getTareasEstudiante(this.estudianteId).subscribe({
      next: (tareas) => {
        const totalTareas = tareas.length;

        // ✅ Obtener entregas del estudiante
        this.api.getResultados(this.estudianteId).subscribe({
          next: (entregas) => {
            // Filtrar entregas con nota (ya calificadas)
            const entregasCalificadas = entregas.filter((e: any) => e.nota !== null && e.nota !== undefined);
            const entregasRealizadas = entregas.length;

            // Calcular pendientes (tareas que NO tienen entrega)
            const tareasIdsConEntrega = entregas.map((e: any) => e.tareaId?._id || e.tareaId);
            const pendientes = tareas.filter((t: any) => !tareasIdsConEntrega.includes(t._id));

            // Calcular promedio solo de entregas calificadas
            let promedio = 0;
            if (entregasCalificadas.length > 0) {
              const sumaNotas = entregasCalificadas.reduce((acc: number, e: any) => acc + e.nota, 0);
              promedio = Math.round((sumaNotas / entregasCalificadas.length) * 10) / 10;
            }

            this.estadisticas = {
              totalTareas: totalTareas,
              entregadas: entregasRealizadas,
              pendientes: pendientes.length,
              promedio: promedio
            };

            // ✅ Guardar tareas pendientes para el badge
            this.tareasPendientes = pendientes;

            this.loading = false;
          },
          error: (error) => {
            console.error('Error al cargar entregas:', error);
            this.loading = false;
          }
        });
      },
      error: (error) => {
        console.error('Error al cargar tareas:', error);
        this.loading = false;
      }
    });
  }

  // ✅ Método para obtener el número de notificaciones (tareas pendientes)
  getNotificaciones(): number {
    return this.tareasPendientes.length;
  }
}
