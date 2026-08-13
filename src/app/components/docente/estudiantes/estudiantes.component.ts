import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-estudiantes',
  templateUrl: './estudiantes.component.html',
  styleUrls: ['./estudiantes.component.css'],
  standalone: false
})
export class EstudiantesComponent implements OnInit {
  // ========== PROPIEDADES ==========
  estudiantes: any[] = [];
  estudiantesFiltrados: any[] = [];
  busqueda: string = '';
  loading: boolean = false;
  docenteId: string = '';

  // ========== CONSTRUCTOR ==========
  constructor(
    private api: ApiService,
    private auth: AuthService
  ) {}

  // ========== MÉTODOS ==========
  ngOnInit() {
    const usuario = this.auth.getUser();
    if (usuario) {
      this.docenteId = usuario.id;
    }
    this.cargarEstudiantes();
  }

  // ✅ Cargar SOLO estudiantes del docente
  cargarEstudiantes() {
    this.loading = true;
    this.api.getEstudiantes().subscribe({
      next: (data) => {
        this.estudiantes = data.filter(
          (e: any) => e.docenteId?._id === this.docenteId || e.docenteId === this.docenteId
        );
        this.estudiantesFiltrados = this.estudiantes;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('❌ Error al cargar estudiantes');
      }
    });
  }

  // ✅ Buscador
  filtrarEstudiantes() {
    const busquedaLower = this.busqueda.toLowerCase().trim();
    if (!busquedaLower) {
      this.estudiantesFiltrados = this.estudiantes;
      return;
    }
    this.estudiantesFiltrados = this.estudiantes.filter(e =>
      e.nombre.toLowerCase().includes(busquedaLower) ||
      e.email.toLowerCase().includes(busquedaLower) ||
      (e.asignaturaId?.nombre && e.asignaturaId.nombre.toLowerCase().includes(busquedaLower))
    );
  }
}
