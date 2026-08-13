import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-resultados',
  templateUrl: './resultados.component.html',
  styleUrls: ['./resultados.component.css'],
  standalone: false
})
export class ResultadosComponent implements OnInit {
  entregas: any[] = [];
  promedio: number = 0;
  total: number = 0;
  loading: boolean = false;
  estudianteId: string = '';
  entregaSeleccionada: any = null;
  fechaActual: string = '';
  tareasPendientes: number = 0;

  constructor(
    private api: ApiService,
    private auth: AuthService
  ) {}

  ngOnInit() {
    const usuario = this.auth.getUser();
    if (usuario) {
      this.estudianteId = usuario.id;
      this.cargarResultados();
    }

    this.fechaActual = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  // ✅ Cargar resultados REALES del estudiante
  cargarResultados() {
    this.loading = true;
    this.api.getHistorial(this.estudianteId).subscribe({
      next: (data) => {
        // ✅ Solo mostrar entregas con nota (ya calificadas)
        this.entregas = (data.entregas || []).filter(
          (e: any) => e.nota !== null && e.nota !== undefined
        );
        this.promedio = data.promedio || 0;
        this.total = this.entregas.length;

        // ✅ Calcular tareas pendientes para el badge
        this.api.getTareasEstudiante(this.estudianteId).subscribe({
          next: (tareas) => {
            const tareasIdsConEntrega = this.entregas.map((e: any) => e.tareaId?._id || e.tareaId);
            this.tareasPendientes = tareas.filter(
              (t: any) => t.activa && !tareasIdsConEntrega.includes(t._id)
            ).length;
          },
          error: () => {
            this.tareasPendientes = 0;
          }
        });

        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('❌ Error al cargar los resultados');
      }
    });
  }

  verDetalle(entrega: any) {
    this.entregaSeleccionada = this.entregaSeleccionada === entrega ? null : entrega;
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

  getColorNota(nota: number): string {
    if (nota === undefined || nota === null) return '#8a9aa8';
    if (nota >= 9) return '#2e7d32';
    if (nota >= 7) return '#4caf50';
    if (nota >= 5) return '#ff9800';
    return '#c62828';
  }

  getEstadoNota(nota: number): string {
    if (nota === undefined || nota === null) return '📊 Sin evaluar';
    if (nota >= 7) return '✅ Aprobado';
    if (nota >= 5) return '⚠️ En recuperación';
    return '❌ Reprobado';
  }

  // ✅ Método para obtener el número de notificaciones
  getNotificaciones(): number {
    return this.tareasPendientes;
  }
}
