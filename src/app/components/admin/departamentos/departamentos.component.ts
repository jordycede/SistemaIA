import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-departamentos',
  templateUrl: './departamentos.component.html',
  styleUrls: ['./departamentos.component.css'],
  standalone: false
})
export class DepartamentosComponent implements OnInit {
  // ========== PROPIEDADES ==========
  departamentos: any[] = [];
  nuevoDepartamento = { nombre: '', descripcion: '' };
  editando: any = null;
  loading: boolean = false;
  mostrarFormulario: boolean = false; // ✅ Controla visibilidad del formulario

  // ========== CONSTRUCTOR ==========
  constructor(private api: ApiService) {}

  // ========== MÉTODOS ==========
  ngOnInit() {
    this.cargarDepartamentos();
  }

  // ✅ Abre el formulario de creación
  abrirFormulario() {
    this.mostrarFormulario = true;
    this.nuevoDepartamento = { nombre: '', descripcion: '' };
    this.editando = null;
  }

  // ✅ Cierra el formulario de creación
  cerrarFormulario() {
    this.mostrarFormulario = false;
    this.nuevoDepartamento = { nombre: '', descripcion: '' };
  }

  cargarDepartamentos() {
    this.loading = true;
    this.api.getDepartamentos().subscribe({
      next: (data) => {
        this.departamentos = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('❌ Error al cargar departamentos');
      }
    });
  }

  crearDepartamento() {
    if (!this.nuevoDepartamento.nombre) {
      alert('⚠️ El nombre es obligatorio');
      return;
    }

    this.api.crearDepartamento(this.nuevoDepartamento).subscribe({
      next: () => {
        this.nuevoDepartamento = { nombre: '', descripcion: '' };
        this.mostrarFormulario = false; // ✅ Cerrar formulario después de crear
        this.cargarDepartamentos();
        alert('✅ Departamento creado correctamente');
      },
      error: (error) => {
        alert('❌ Error: ' + error.error?.error);
      }
    });
  }

  editarDepartamento(depto: any) {
    this.editando = { ...depto };
    this.mostrarFormulario = false; // ✅ Cerrar formulario si está abierto
  }

  actualizarDepartamento() {
    if (!this.editando) return;

    this.api.updateDepartamento(this.editando._id, this.editando).subscribe({
      next: () => {
        this.editando = null;
        this.cargarDepartamentos();
        alert('✅ Departamento actualizado correctamente');
      },
      error: (error) => {
        alert('❌ Error: ' + error.error?.error);
      }
    });
  }

  eliminarDepartamento(id: string) {
    if (!confirm('¿Estás seguro de eliminar este departamento?')) return;

    this.api.deleteDepartamento(id).subscribe({
      next: () => {
        this.cargarDepartamentos();
        alert('✅ Departamento eliminado correctamente');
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
