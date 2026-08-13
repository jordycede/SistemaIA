import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  standalone: false
})
export class DashboardComponent implements OnInit {
  // ========== PROPIEDADES ==========
  estadisticas = {
    totalEstudiantes: 0,
    totalTareas: 0,
    entregasPendientes: 0
    // ❌ ELIMINADO: promedioGeneral
  };
  loading: boolean = false;
  fechaActual: string = '';
  docenteId: string = '';

  // ========== CONSTRUCTOR ==========
  constructor(
    private api: ApiService,
    private auth: AuthService
  ) {}

  // ========== MÉTODOS ==========
  ngOnInit() {
    this.fechaActual = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const usuario = this.auth.getUser();
    if (usuario) {
      this.docenteId = usuario.id;
      this.cargarEstadisticas();
    }
  }

  cargarEstadisticas() {
    this.loading = true;

    // 1. Obtener estudiantes del docente
    this.api.getEstudiantes().subscribe({
      next: (estudiantes) => {
        // Filtrar estudiantes que pertenecen a este docente
        const estudiantesDocente = estudiantes.filter(
          (e: any) => e.docenteId?._id === this.docenteId || e.docenteId === this.docenteId
        );
        this.estadisticas.totalEstudiantes = estudiantesDocente.length;

        // 2. Obtener tareas del docente
        this.api.getTareasDocente().subscribe({
          next: (tareas) => {
            // Filtrar tareas del docente
            const tareasDocente = tareas.filter(
              (t: any) => t.docenteId?._id === this.docenteId || t.docenteId === this.docenteId
            );
            // Solo tareas activas
            const tareasActivas = tareasDocente.filter((t: any) => t.activa === true);
            this.estadisticas.totalTareas = tareasActivas.length;

            // 3. Calcular entregas pendientes
            // Para cada tarea activa, contar cuántos estudiantes no han entregado
            let pendientes = 0;
            const estudiantesIds = estudiantesDocente.map((e: any) => e._id);

            // Por cada tarea activa, verificar cuántos estudiantes han entregado
            for (const tarea of tareasActivas) {
              this.api.getEntregasByTarea(tarea._id).subscribe({
                next: (entregas) => {
                  const estudiantesEntregaron = entregas.map((e: any) => e.estudianteId?._id || e.estudianteId);
                  const noEntregaron = estudiantesIds.filter(
                    (id: string) => !estudiantesEntregaron.includes(id)
                  );
                  pendientes += noEntregaron.length;

                  // Actualizar el valor final
                  this.estadisticas.entregasPendientes = pendientes;
                  this.loading = false;
                },
                error: (error) => {
                  console.error('Error al obtener entregas:', error);
                  this.loading = false;
                }
              });
            }

            // Si no hay tareas activas, las entregas pendientes son 0
            if (tareasActivas.length === 0) {
              this.estadisticas.entregasPendientes = 0;
              this.loading = false;
            }

            this.loading = false;
          },
          error: (error) => {
            console.error('Error al cargar tareas:', error);
            this.loading = false;
          }
        });
      },
      error: (error) => {
        console.error('Error al cargar estudiantes:', error);
        this.loading = false;
      }
    });
  }
}
