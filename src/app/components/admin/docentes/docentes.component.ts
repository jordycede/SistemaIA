import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-docentes',
  templateUrl: './docentes.component.html',
  styleUrls: ['./docentes.component.css'],
  standalone: false
})
export class DocentesComponent implements OnInit {
  docentes: any[] = [];
  docentesFiltrados: any[] = [];
  departamentos: any[] = [];
  asignaturas: any[] = [];
  busqueda: string = '';

  modelosGemini = [
    { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
    { value: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite' },
    { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' }
  ];

  nuevoDocente = {
    nombre: '',
    email: '',
    password: '',
    departamentoId: '',
    asignaturas: [] as string[],
    apiKeyGemini: '',
    modeloGemini: 'gemini-2.5-flash'
  };

  editando: any = null;
  loading: boolean = false;
  mostrarFormulario: boolean = false;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.cargarDocentes();
    this.cargarDepartamentos();
    this.cargarAsignaturas();
  }

  cargarDocentes() {
    this.loading = true;
    this.api.getDocentes().subscribe({
      next: (data) => {
        this.docentes = data;
        this.docentesFiltrados = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('❌ Error al cargar docentes');
      }
    });
  }

  cargarDepartamentos() {
    this.api.getDepartamentos().subscribe({
      next: (data) => { this.departamentos = data; },
      error: (error) => {
        console.error('Error:', error);
        alert('❌ Error al cargar departamentos');
      }
    });
  }

  cargarAsignaturas() {
    this.api.getAsignaturas().subscribe({
      next: (data) => { this.asignaturas = data; },
      error: (error) => {
        console.error('Error:', error);
        alert('❌ Error al cargar asignaturas');
      }
    });
  }

  filtrarDocentes() {
    const busquedaLower = this.busqueda.toLowerCase().trim();
    if (!busquedaLower) {
      this.docentesFiltrados = this.docentes;
      return;
    }
    this.docentesFiltrados = this.docentes.filter(d =>
      d.nombre.toLowerCase().includes(busquedaLower) ||
      d.email.toLowerCase().includes(busquedaLower) ||
      (d.departamentoId?.nombre && d.departamentoId.nombre.toLowerCase().includes(busquedaLower))
    );
  }

  abrirFormulario() {
    this.mostrarFormulario = true;
  }

  cerrarFormulario() {
    this.mostrarFormulario = false;
    this.nuevoDocente = {
      nombre: '',
      email: '',
      password: '',
      departamentoId: '',
      asignaturas: [],
      apiKeyGemini: '',
      modeloGemini: 'gemini-2.5-flash'
    };
  }

  registrarDocente() {
    if (!this.nuevoDocente.nombre || !this.nuevoDocente.email || !this.nuevoDocente.password) {
      alert('⚠️ Nombre, email y contraseña son obligatorios');
      return;
    }

    this.api.registrarDocente(this.nuevoDocente).subscribe({
      next: () => {
        this.cerrarFormulario();
        this.cargarDocentes();
        alert('✅ Docente registrado correctamente');
      },
      error: (error) => {
        alert('❌ Error: ' + error.error?.error);
      }
    });
  }

  editarDocente(docente: any) {
    this.editando = {
      ...docente,
      asignaturas: docente.asignaturas?.map((a: any) => a._id || a) || [],
      apiKeyGemini: '', // se deja vacío: solo se sobreescribe si el admin escribe una nueva
      modeloGemini: docente.modeloGemini || 'gemini-2.5-flash',
      tieneApiKeyActual: !!docente.apiKeyGemini
    };
  }

  actualizarDocente() {
    if (!this.editando) return;

    this.api.updateDocente(this.editando._id, this.editando).subscribe({
      next: () => {
        this.editando = null;
        this.cargarDocentes();
        alert('✅ Docente actualizado correctamente');
      },
      error: (error) => {
        alert('❌ Error: ' + error.error?.error);
      }
    });
  }

  eliminarDocente(id: string) {
    if (!confirm('¿Estás seguro de eliminar este docente?')) return;

    this.api.deleteDocente(id).subscribe({
      next: () => {
        this.cargarDocentes();
        alert('✅ Docente eliminado correctamente');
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
