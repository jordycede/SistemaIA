import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-tareas',
  templateUrl: './tareas.component.html',
  styleUrls: ['./tareas.component.css'],
  standalone: false
})
export class TareasComponent implements OnInit {
  // ========== PROPIEDADES ==========
  tareas: any[] = [];
  tareasFiltradas: any[] = [];
  busqueda: string = '';
  asignaturas: any[] = [];
  nuevaTarea = {
    titulo: '',
    textoOriginal: '',
    objetivos: '',
    instrucciones: '',
    rubrica: {
      criterios: [{ nombre: '', porcentaje: 0, descripcion: '' }],
      total: 100
    },
    asignaturaId: '',
    fechaLimite: '',
    docenteId: ''
  };
  editando: any = null;
  loading: boolean = false;
  mostrarFormulario: boolean = false;
  docenteId: string = '';
  docenteAsignaturas: string[] = [];

  // ========== DOCUMENTO FUENTE (criterio 3) ==========
  documentoFuenteArchivo: File | null = null;
  documentoFuenteArchivoEdit: File | null = null;

  // ========== PROPIEDADES PARA PDF/ZIP ==========
  pdfArchivo: File | null = null;
  procesandoPDF: boolean = false;
  mensajePDF: string = '';
  mensajePDFError: boolean = false;
  dragOver: boolean = false;

  // ========== PROPIEDADES PARA MODAL DE PDF ==========
  modalPDFAbierto: boolean = false;
  datosPDF: any = {
    titulo: '',
    asignatura: '',
    fechaLimite: '',
    textoOriginal: '',
    objetivos: '',
    instrucciones: '',
    rubrica: {
      criterios: []
    }
  };
  asignaturaSeleccionadaPDF: string = '';
  modoEdicionPDF: boolean = false;

  // ========== MODAL DE DETALLE ==========
  modalAbierto: boolean = false;
  tareaSeleccionada: any = null;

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
      this.nuevaTarea.docenteId = this.docenteId;
      if (usuario.asignaturas) {
        this.docenteAsignaturas = usuario.asignaturas.map((a: any) => a._id || a);
      }
    }
    this.cargarTareas();
    this.cargarAsignaturas();
  }

  // ========== NUEVO: validación de suma de porcentajes ==========
  sumaPorcentajes(criterios: any[]): number {
    return criterios.reduce((acc, c) => acc + (Number(c.porcentaje) || 0), 0);
  }

  abrirFormulario() {
    this.mostrarFormulario = true;
    this.nuevaTarea = {
      titulo: '',
      textoOriginal: '',
      objetivos: '',
      instrucciones: '',
      rubrica: { criterios: [{ nombre: '', porcentaje: 0, descripcion: '' }], total: 100 },
      asignaturaId: '',
      fechaLimite: '',
      docenteId: this.docenteId
    };
    this.documentoFuenteArchivo = null;
    this.editando = null;
    this.pdfArchivo = null;
    this.mensajePDF = '';
    this.mensajePDFError = false;
    this.procesandoPDF = false;
    this.modalPDFAbierto = false;
  }

  cerrarFormulario() {
    this.mostrarFormulario = false;
    this.nuevaTarea = {
      titulo: '',
      textoOriginal: '',
      objetivos: '',
      instrucciones: '',
      rubrica: { criterios: [{ nombre: '', porcentaje: 0, descripcion: '' }], total: 100 },
      asignaturaId: '',
      fechaLimite: '',
      docenteId: this.docenteId
    };
    this.documentoFuenteArchivo = null;
    this.pdfArchivo = null;
    this.mensajePDF = '';
    this.procesandoPDF = false;
    this.modalPDFAbierto = false;
  }

  cargarTareas() {
    this.loading = true;
    this.api.getTareasDocente().subscribe({
      next: (data) => {
        this.tareas = data.filter(
          (t: any) => t.docenteId?._id === this.docenteId || t.docenteId === this.docenteId
        );
        this.tareasFiltradas = this.tareas;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('❌ Error al cargar tareas');
      }
    });
  }

  filtrarTareas() {
    const busquedaLower = this.busqueda.toLowerCase().trim();
    if (!busquedaLower) {
      this.tareasFiltradas = this.tareas;
      return;
    }
    this.tareasFiltradas = this.tareas.filter(t =>
      t.titulo.toLowerCase().includes(busquedaLower) ||
      (t.asignaturaId?.nombre && t.asignaturaId.nombre.toLowerCase().includes(busquedaLower)) ||
      t.textoOriginal.toLowerCase().includes(busquedaLower)
    );
  }

  cargarAsignaturas() {
    this.api.getAsignaturas().subscribe({
      next: (data) => {
        this.asignaturas = data.filter((a: any) =>
          this.docenteAsignaturas.includes(a._id)
        );
      },
      error: (error) => {
        console.error('Error:', error);
      }
    });
  }

  // ========== DOCUMENTO FUENTE (criterio 3) ==========
  onDocumentoFuenteSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.documentoFuenteArchivo = file;
    }
  }

  onDocumentoFuenteEditSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.documentoFuenteArchivoEdit = file;
    }
  }

  // ========== MÉTODOS PARA PDF/ZIP ==========
  private esArchivoValido(file: File): boolean {
    const tiposValidos = [
      'application/pdf',
      'application/zip',
      'application/x-zip-compressed'
    ];
    return tiposValidos.includes(file.type) || file.name.toLowerCase().endsWith('.zip');
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (!this.esArchivoValido(file)) {
        this.mensajePDF = '⚠️ Solo se permiten archivos PDF o ZIP';
        this.mensajePDFError = true;
        return;
      }
      this.pdfArchivo = file;
      this.mensajePDF = '';
      this.mensajePDFError = false;
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (this.esArchivoValido(file)) {
        this.pdfArchivo = file;
        this.mensajePDF = '';
        this.mensajePDFError = false;
      } else {
        this.mensajePDF = '⚠️ Solo se permiten archivos PDF o ZIP';
        this.mensajePDFError = true;
      }
    }
  }

  eliminarPDF() {
    this.pdfArchivo = null;
    this.mensajePDF = '';
    this.mensajePDFError = false;
    const input = document.getElementById('pdfUpload') as HTMLInputElement;
    if (input) input.value = '';
  }

  procesarPDF() {
    if (!this.pdfArchivo) {
      this.mensajePDF = '⚠️ Selecciona un archivo PDF o ZIP primero';
      this.mensajePDFError = true;
      return;
    }

    this.procesandoPDF = true;
    this.mensajePDF = '🔄 Procesando archivo...';
    this.mensajePDFError = false;

    const formData = new FormData();
    formData.append('pdfFile', this.pdfArchivo);

    this.api.procesarPDF(formData).subscribe({
      next: (response: any) => {
        this.procesandoPDF = false;

        if (response.success && response.datos) {
          this.datosPDF = response.datos;
          this.asignaturaSeleccionadaPDF = this.buscarAsignaturaPorNombre(this.datosPDF.asignatura);

          this.modalPDFAbierto = true;
          this.modoEdicionPDF = false;

          this.pdfArchivo = null;
          const input = document.getElementById('pdfUpload') as HTMLInputElement;
          if (input) input.value = '';

          this.mensajePDF = '';
        } else {
          this.mensajePDF = '❌ No se pudieron extraer los datos del archivo';
          this.mensajePDFError = true;
        }
      },
      error: (error) => {
        this.procesandoPDF = false;
        this.mensajePDF = '❌ Error al procesar el archivo: ' + (error.error?.error || 'Intenta de nuevo');
        this.mensajePDFError = true;
        console.error('Error procesando archivo:', error);
      }
    });
  }

  buscarAsignaturaPorNombre(nombre: string): string {
    if (!nombre) return '';

    const asignatura = this.asignaturas.find(a =>
      a.nombre.toLowerCase().includes(nombre.toLowerCase()) ||
      nombre.toLowerCase().includes(a.nombre.toLowerCase())
    );

    return asignatura ? asignatura._id : '';
  }

  activarEdicionPDF() {
    this.modoEdicionPDF = true;
  }

  cancelarEdicionPDF() {
    this.modoEdicionPDF = false;
  }

  cerrarModalPDF() {
    this.modalPDFAbierto = false;
    this.modoEdicionPDF = false;
    this.datosPDF = {
      titulo: '',
      asignatura: '',
      fechaLimite: '',
      textoOriginal: '',
      objetivos: '',
      instrucciones: '',
      rubrica: { criterios: [] }
    };
    this.asignaturaSeleccionadaPDF = '';
  }

  agregarCriterioPDF() {
    this.datosPDF.rubrica.criterios.push({
      nombre: '',
      porcentaje: 0,
      descripcion: ''
    });
  }

  eliminarCriterioPDF(index: number) {
    this.datosPDF.rubrica.criterios.splice(index, 1);
  }

  enviarTareaDesdePDF() {
    if (!this.datosPDF.titulo || !this.datosPDF.textoOriginal || !this.asignaturaSeleccionadaPDF) {
      alert('⚠️ Título, texto original y asignatura son obligatorios');
      return;
    }

    if (!this.datosPDF.rubrica.criterios || this.datosPDF.rubrica.criterios.length === 0) {
      alert('⚠️ La rúbrica debe tener al menos un criterio');
      return;
    }

    for (let criterio of this.datosPDF.rubrica.criterios) {
      if (!criterio.nombre || criterio.porcentaje <= 0) {
        alert('⚠️ Todos los criterios deben tener nombre y porcentaje válido');
        return;
      }
    }

    // ========== NUEVO: validar que los porcentajes sumen 100% ==========
    const sumaPDF = this.sumaPorcentajes(this.datosPDF.rubrica.criterios);
    if (sumaPDF !== 100) {
      alert(`⚠️ Los porcentajes de los criterios deben sumar 100%. Actualmente suman ${sumaPDF}%`);
      return;
    }

    const tareaData = {
      titulo: this.datosPDF.titulo,
      textoOriginal: this.datosPDF.textoOriginal,
      objetivos: this.datosPDF.objetivos || '',
      instrucciones: this.datosPDF.instrucciones || '',
      rubrica: {
        criterios: this.datosPDF.rubrica.criterios,
        total: 100
      },
      asignaturaId: this.asignaturaSeleccionadaPDF,
      fechaLimite: this.datosPDF.fechaLimite || '',
      docenteId: this.docenteId
    };

    this.api.crearTarea(tareaData).subscribe({
      next: () => {
        this.modalPDFAbierto = false;
        this.cargarTareas();
        alert('✅ Tarea creada correctamente desde el archivo');
      },
      error: (error) => {
        alert('❌ Error al crear la tarea: ' + (error.error?.error || 'Intenta de nuevo'));
        console.error('Error:', error);
      }
    });
  }

  // ========== CRUD TAREAS (ahora con documento fuente) ==========
  crearTarea() {
    if (!this.nuevaTarea.titulo || !this.nuevaTarea.textoOriginal || !this.nuevaTarea.asignaturaId) {
      alert('⚠️ Título, texto original y asignatura son obligatorios');
      return;
    }

    // ========== NUEVO: validar que los porcentajes sumen 100% ==========
    const sumaCrear = this.sumaPorcentajes(this.nuevaTarea.rubrica.criterios);
    if (sumaCrear !== 100) {
      alert(`⚠️ Los porcentajes de los criterios deben sumar 100%. Actualmente suman ${sumaCrear}%`);
      return;
    }

    this.nuevaTarea.docenteId = this.docenteId;

    const formData = new FormData();
    formData.append('titulo', this.nuevaTarea.titulo);
    formData.append('textoOriginal', this.nuevaTarea.textoOriginal);
    formData.append('objetivos', this.nuevaTarea.objetivos || '');
    formData.append('instrucciones', this.nuevaTarea.instrucciones || '');
    formData.append('rubrica', JSON.stringify(this.nuevaTarea.rubrica));
    formData.append('asignaturaId', this.nuevaTarea.asignaturaId);
    formData.append('fechaLimite', this.nuevaTarea.fechaLimite);
    formData.append('docenteId', this.docenteId);

    if (this.documentoFuenteArchivo) {
      formData.append('documentoFuente', this.documentoFuenteArchivo);
    }

    this.api.crearTarea(formData).subscribe({
      next: () => {
        this.nuevaTarea = {
          titulo: '',
          textoOriginal: '',
          objetivos: '',
          instrucciones: '',
          rubrica: { criterios: [{ nombre: '', porcentaje: 0, descripcion: '' }], total: 100 },
          asignaturaId: '',
          fechaLimite: '',
          docenteId: this.docenteId
        };
        this.documentoFuenteArchivo = null;
        this.mostrarFormulario = false;
        this.cargarTareas();
        alert('✅ Tarea creada correctamente');
      },
      error: (error) => {
        alert('❌ Error: ' + (error.error?.error || 'Intenta de nuevo'));
      }
    });
  }

  agregarCriterio() {
    this.nuevaTarea.rubrica.criterios.push({ nombre: '', porcentaje: 0, descripcion: '' });
  }

  eliminarCriterio(index: number) {
    this.nuevaTarea.rubrica.criterios.splice(index, 1);
  }

  editarTarea(tarea: any) {
    this.editando = { ...tarea };
    this.documentoFuenteArchivoEdit = null;
    this.mostrarFormulario = false;
  }

  actualizarTarea() {
    if (!this.editando) return;

    // ========== NUEVO: validar que los porcentajes sumen 100% ==========
    const sumaEditar = this.sumaPorcentajes(this.editando.rubrica.criterios);
    if (sumaEditar !== 100) {
      alert(`⚠️ Los porcentajes de los criterios deben sumar 100%. Actualmente suman ${sumaEditar}%`);
      return;
    }

    const formData = new FormData();
    formData.append('titulo', this.editando.titulo);
    formData.append('textoOriginal', this.editando.textoOriginal);
    formData.append('objetivos', this.editando.objetivos || '');
    formData.append('instrucciones', this.editando.instrucciones || '');
    formData.append('rubrica', JSON.stringify(this.editando.rubrica));
    formData.append('asignaturaId', this.editando.asignaturaId?._id || this.editando.asignaturaId);
    formData.append('fechaLimite', this.editando.fechaLimite);
    formData.append('activa', String(this.editando.activa));

    if (this.documentoFuenteArchivoEdit) {
      formData.append('documentoFuente', this.documentoFuenteArchivoEdit);
    }

    this.api.updateTarea(this.editando._id, formData).subscribe({
      next: () => {
        this.editando = null;
        this.documentoFuenteArchivoEdit = null;
        this.cargarTareas();
        alert('✅ Tarea actualizada correctamente');
      },
      error: (error) => {
        alert('❌ Error: ' + (error.error?.error || 'Intenta de nuevo'));
      }
    });
  }

  eliminarTarea(id: string) {
    if (!confirm('¿Estás seguro de eliminar esta tarea?')) return;

    this.api.deleteTarea(id).subscribe({
      next: () => {
        this.cargarTareas();
        alert('✅ Tarea eliminada correctamente');
      },
      error: (error) => {
        alert('❌ Error: ' + error.error?.error);
      }
    });
  }

  cancelarEdicion() {
    this.editando = null;
    this.documentoFuenteArchivoEdit = null;
  }

  toggleActiva(tarea: any) {
    const nuevaActiva = !tarea.activa;
    this.api.updateTarea(tarea._id, { ...tarea, activa: nuevaActiva }).subscribe({
      next: () => {
        tarea.activa = nuevaActiva;
        alert(nuevaActiva ? '✅ Tarea activada' : '⏸️ Tarea desactivada');
      },
      error: (error) => {
        alert('❌ Error: ' + error.error?.error);
      }
    });
  }

  abrirModal(tarea: any) {
    this.tareaSeleccionada = tarea;
    this.modalAbierto = true;
    document.body.style.overflow = 'hidden';
  }

  cerrarModal() {
    this.modalAbierto = false;
    this.tareaSeleccionada = null;
    document.body.style.overflow = 'auto';
  }

  cerrarModalFondo(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.cerrarModal();
    }
  }
}
