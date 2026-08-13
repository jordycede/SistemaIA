import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-tareas-estudiante',
  templateUrl: './tareas-estu.component.html',
  styleUrls: ['./tareas-estu.component.css'],
  standalone: false
})
export class TareasEstuComponent implements OnInit {
  tareas: any[] = [];
  loading: boolean = false;
  estudianteId: string = '';
  fechaActual: string = '';
  tareasPendientes: number = 0;
  eliminandoId: string | null = null;

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    const usuario = this.auth.getUser();
    if (usuario) {
      this.estudianteId = usuario.id;
      this.cargarTareas();
    }

    this.fechaActual = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  cargarTareas() {
    this.loading = true;
    this.api.getTareasEstudiante(this.estudianteId).subscribe({
      next: (data) => {
        this.api.getResultados(this.estudianteId).subscribe({
          next: (entregas) => {
            this.tareas = data.map((tarea: any) => {
              const entrega = entregas.find(
                (e: any) => (e.tareaId?._id || e.tareaId) === tarea._id
              );
              return {
                ...tarea,
                entregada: !!entrega,
                entregaId: entrega ? entrega._id : null,
                calificada: entrega ? (entrega.nota !== null && entrega.nota !== undefined) : false
              };
            });

            this.tareasPendientes = this.tareas.filter(
              (t: any) => t.activa && !t.entregada && !this.isVencida(t.fechaLimite)
            ).length;

            this.loading = false;
          },
          error: (error) => {
            console.error('Error al cargar entregas:', error);
            this.tareas = data;
            this.loading = false;
          }
        });
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('❌ Error al cargar las tareas');
      }
    });
  }

  verDetalle(tareaId: string) {
    this.router.navigate(['/estudiante/entregar', tareaId]);
  }

  eliminarEntrega(tarea: any) {
    if (!tarea.entregaId) return;

    if (!confirm('¿Estás seguro de eliminar esta entrega? Podrás volver a entregarla después.')) {
      return;
    }

    this.eliminandoId = tarea.entregaId;

    this.api.eliminarEntrega(tarea.entregaId, this.estudianteId).subscribe({
      next: () => {
        this.eliminandoId = null;
        this.cargarTareas();
      },
      error: (error) => {
        this.eliminandoId = null;
        console.error('Error al eliminar entrega:', error);
        alert('❌ Error al eliminar: ' + (error.error?.error || 'Intenta de nuevo'));
      }
    });
  }

  isVencida(fechaLimite: string): boolean {
    if (!fechaLimite) return false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fecha = new Date(fechaLimite);
    fecha.setHours(0, 0, 0, 0);
    return fecha < hoy;
  }

  getNotificaciones(): number {
    return this.tareasPendientes;
  }
}
