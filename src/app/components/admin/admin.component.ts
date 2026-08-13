import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css'],
  standalone: false
})
export class AdminComponent implements OnInit {
  nombre: string = '';
  fechaActual: string = '';
  isSidebarOpen: boolean = false;

  // ✅ Estadísticas para los badges
  totalDepartamentos: number = 0;
  totalAsignaturas: number = 0;
  totalDocentes: number = 0;
  notificaciones: number = 0;

  constructor(
    private auth: AuthService,
    private api: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    // Verificar que sea admin
    const usuario = this.auth.getUser();
    if (!usuario || usuario.rol !== 'admin') {
      this.router.navigate(['/login']);
      return;
    }
    this.nombre = usuario.nombre;

    this.fechaActual = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // ✅ Cargar estadísticas para los badges
    this.cargarEstadisticas();
  }

  // ✅ Cargar estadísticas reales
  cargarEstadisticas() {
    // Departamentos
    this.api.getDepartamentos().subscribe({
      next: (data) => {
        this.totalDepartamentos = data.length;
        this.actualizarNotificaciones();
      },
      error: (error) => console.error('Error cargando departamentos:', error)
    });

    // Asignaturas
    this.api.getAsignaturas().subscribe({
      next: (data) => {
        this.totalAsignaturas = data.length;
        this.actualizarNotificaciones();
      },
      error: (error) => console.error('Error cargando asignaturas:', error)
    });

    // Docentes
    this.api.getDocentes().subscribe({
      next: (data) => {
        this.totalDocentes = data.length;
        this.actualizarNotificaciones();
      },
      error: (error) => console.error('Error cargando docentes:', error)
    });
  }

  // ✅ Actualizar contador de notificaciones (suma de todos los elementos)
  actualizarNotificaciones() {
    this.notificaciones = this.totalDepartamentos + this.totalAsignaturas + this.totalDocentes;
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
