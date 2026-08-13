import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-asignaturas',
  templateUrl: './asignaturas.component.html',
  styleUrls: ['./asignaturas.component.css'],
  standalone: false
})
export class AsignaturasComponent implements OnInit {
  // ========== PROPIEDADES ==========
  asignaturas: any[] = [];
  asignaturasFiltradas: any[] = [];
  departamentos: any[] = [];
  busqueda: string = '';

  nuevaAsignatura = {
    nombre: '',
    descripcion: '',
    departamentoId: ''
  };

  editando: any = null;
  loading: boolean = false;
  mostrarFormulario: boolean = false;

  // ========== CONSTRUCTOR ==========
  constructor(private api: ApiService) {}

  // ========== MÉTODOS ==========
  ngOnInit() {
    this.cargarAsignaturas();
    this.cargarDepartamentos();
  }

  // ========== CARGAR DATOS ==========
  cargarAsignaturas() {
    this.loading = true;
    this.api.getAsignaturas().subscribe({
      next: (data) => {
        this.asignaturas = data;
        this.asignaturasFiltradas = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('❌ Error al cargar asignaturas');
      }
    });
  }

  cargarDepartamentos() {
    this.api.getDepartamentos().subscribe({
      next: (data) => {
        this.departamentos = data;
      },
      error: (error) => {
        console.error('Error:', error);
        alert('❌ Error al cargar departamentos');
      }
    });
  }

  // ========== FILTRAR ==========
  filtrarAsignaturas() {
    const busquedaLower = this.busqueda.toLowerCase().trim();
    if (!busquedaLower) {
      this.asignaturasFiltradas = this.asignaturas;
      return;
    }
    this.asignaturasFiltradas = this.asignaturas.filter(a =>
      a.nombre.toLowerCase().includes(busquedaLower) ||
      a.descripcion.toLowerCase().includes(busquedaLower) ||
      (a.departamentoId?.nombre && a.departamentoId.nombre.toLowerCase().includes(busquedaLower))
    );
  }

  // ========== FORMULARIO ==========
  abrirFormulario() {
    this.mostrarFormulario = true;
  }

  cerrarFormulario() {
    this.mostrarFormulario = false;
    this.nuevaAsignatura = {
      nombre: '',
      descripcion: '',
      departamentoId: ''
    };
  }

  // ========== CRUD ASIGNATURAS ==========
  crearAsignatura() {
    if (!this.nuevaAsignatura.nombre) {
      alert('⚠️ El nombre es obligatorio');
      return;
    }
    if (!this.nuevaAsignatura.departamentoId) {
      alert('⚠️ Debes seleccionar un departamento');
      return;
    }

    this.api.crearAsignatura(this.nuevaAsignatura).subscribe({
      next: () => {
        this.cerrarFormulario();
        this.cargarAsignaturas();
        alert('✅ Asignatura creada correctamente');
      },
      error: (error) => {
        alert('❌ Error: ' + error.error?.error);
      }
    });
  }

  editarAsignatura(asignatura: any) {
    this.editando = { ...asignatura };
  }

  actualizarAsignatura() {
    if (!this.editando) return;

    this.api.updateAsignatura(this.editando._id, this.editando).subscribe({
      next: () => {
        this.editando = null;
        this.cargarAsignaturas();
        alert('✅ Asignatura actualizada correctamente');
      },
      error: (error) => {
        alert('❌ Error: ' + error.error?.error);
      }
    });
  }

  eliminarAsignatura(id: string) {
    if (!confirm('¿Estás seguro de eliminar esta asignatura?')) return;

    this.api.deleteAsignatura(id).subscribe({
      next: () => {
        this.cargarAsignaturas();
        alert('✅ Asignatura eliminada correctamente');
      },
      error: (error) => {
        alert('❌ Error: ' + error.error?.error);
      }
    });
  }

  cancelarEdicion() {
    this.editando = null;
  }
}
