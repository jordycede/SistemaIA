import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-calificaciones',
  templateUrl: './calificaciones.component.html',
  styleUrls: ['./calificaciones.component.css'],
  standalone: false
})
export class CalificacionesComponent implements OnInit {
  tareas: any[] = [];
  docenteId: string = '';
  fechaActual: string = '';
  loading: boolean = false;
  mensaje: string = '';
  mensajeError: boolean = false;

  urlBackend: string = 'http://localhost:3000';

  // ========== INDIVIDUAL ==========
  entregas: any[] = [];
  estudiantes: any[] = [];
  tareaSeleccionadaIndividual: string = '';
  estudianteSeleccionado: string = '';
  resumen: string = '';
  archivoSeleccionado: string = '';
  archivoUrlSeleccionado: string = '';   // 👈 NUEVO
  resultadoEvaluacion: any = null;
  mostrarResultados: boolean = false;
  mensajeErrorIndividual: string = '';

  // ========== MASIVA ==========
  tareaSeleccionadaMasiva: string = '';
  archivoZip: File | null = null;
  nombreArchivo: string = '';
  resultadosMasivos: any[] = [];
  mostrarResultadosMasivos: boolean = false;
  descargandoEntregas: boolean = false;   // 👈 NUEVO

  tabActivo: string = 'individual';

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit() {
    const usuario = this.auth.getUser();
    if (usuario) {
      this.docenteId = usuario.id;
    }

    this.fechaActual = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    this.cargarTareas();
  }

  cambiarTab(tab: string) {
    this.tabActivo = tab;
    this.mensaje = '';
    this.mensajeError = false;
  }

  cargarTareas() {
    this.loading = true;
    this.api.getTareasDocente().subscribe({
      next: (data) => {
        this.tareas = data.filter(
          (t: any) => (t.docenteId?._id === this.docenteId || t.docenteId === this.docenteId) && t.activa === true
        );
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('❌ Error al cargar tareas');
      }
    });
  }

  // ==========================================
  // ========== CALIFICACIÓN INDIVIDUAL ==========
  // ==========================================

  onTareaSeleccionadaIndividual() {
    if (!this.tareaSeleccionadaIndividual) {
      this.estudiantes = [];
      this.entregas = [];
      this.resultadoEvaluacion = null;
      this.resumen = '';
      this.estudianteSeleccionado = '';
      this.mostrarResultados = false;
      this.archivoSeleccionado = '';
      this.archivoUrlSeleccionado = '';
      return;
    }
    this.cargarEntregasIndividual();
  }

  cargarEntregasIndividual() {
    this.loading = true;
    this.api.getEntregasByTarea(this.tareaSeleccionadaIndividual).subscribe({
      next: (data) => {
        this.entregas = data;
        this.estudiantes = data
          .filter((e: any) => e.estudianteId)
          .map((e: any) => e.estudianteId);
        this.loading = false;
        this.resultadoEvaluacion = null;
        this.mensajeErrorIndividual = '';
        this.resumen = '';
        this.estudianteSeleccionado = '';
        this.mostrarResultados = false;
        this.archivoSeleccionado = '';
        this.archivoUrlSeleccionado = '';
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('❌ Error al cargar entregas');
      }
    });
  }

  onEstudianteSeleccionado() {
    const entrega = this.entregas.find(
      (e) => e.estudianteId?._id === this.estudianteSeleccionado || e.estudianteId === this.estudianteSeleccionado
    );
    if (entrega) {
      this.resumen = entrega.resumen;
      this.archivoSeleccionado = entrega.nombreArchivo || '';
      this.archivoUrlSeleccionado = entrega.archivoUrl || '';   // 👈 NUEVO
      this.resultadoEvaluacion = null;
      this.mensajeErrorIndividual = '';
      this.mostrarResultados = false;
    } else {
      this.resumen = '';
      this.archivoSeleccionado = '';
      this.archivoUrlSeleccionado = '';
    }
  }

  calificarIndividual() {
    if (!this.resumen) {
      this.mensajeErrorIndividual = 'El estudiante no ha entregado un resumen';
      return;
    }

    this.loading = true;
    this.mensajeErrorIndividual = '';
    this.resultadoEvaluacion = null;
    this.mostrarResultados = false;

    const data = {
      tareaId: this.tareaSeleccionadaIndividual,
      estudianteId: this.estudianteSeleccionado,
      resumen: this.resumen
    };

    this.api.calificarIndividual(data).subscribe({
      next: (response) => {
        this.resultadoEvaluacion = response.evaluacion;
        this.mostrarResultados = true;
        this.loading = false;
        alert(`✅ Calificación realizada correctamente\nNota: ${response.evaluacion?.nota}/10`);
        this.cargarEntregasIndividual();
      },
      error: (error) => {
        console.error('Error:', error);
        this.mensajeErrorIndividual = error.error?.error || 'Error al calificar';
        this.loading = false;
      }
    });
  }

  descargarInformeIndividual() {
    if (!this.tareaSeleccionadaIndividual || !this.estudianteSeleccionado) {
      alert('⚠️ Selecciona una tarea y un estudiante primero');
      return;
    }

    this.api.descargarInformeIndividual(this.tareaSeleccionadaIndividual, this.estudianteSeleccionado).subscribe({
      next: (response) => {
        const blob = new Blob([response], { type: 'application/vnd.ms-excel' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;

        const estudiante = this.estudiantes.find(e => e._id === this.estudianteSeleccionado);
        const nombreEstudiante = estudiante?.nombre || 'estudiante';
        a.download = `informe_${nombreEstudiante.replace(/\s/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;

        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Error:', error);
        alert('❌ Error al descargar el informe individual');
      }
    });
  }

  // ========== NUEVO: helpers para visor de documento ==========
  esPDF(nombreArchivo: string): boolean {
    if (!nombreArchivo) return false;
    return nombreArchivo.toLowerCase().endsWith('.pdf');
  }

  esWord(nombreArchivo: string): boolean {
    if (!nombreArchivo) return false;
    const nombre = nombreArchivo.toLowerCase();
    return nombre.endsWith('.doc') || nombre.endsWith('.docx');
  }

  getUrlArchivo(archivoUrl: string): string {
    return this.urlBackend + archivoUrl;
  }

  getUrlSeguraIframe(archivoUrl: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.urlBackend + archivoUrl);
  }

  // ==========================================
  // ========== CALIFICACIÓN MASIVA ==========
  // ==========================================

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.archivoZip = file;
      this.nombreArchivo = file.name;
      this.mensaje = '';
      this.mensajeError = false;
    }
  }

  onDropMasivo(event: DragEvent) {
    event.preventDefault();
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.name.endsWith('.zip')) {
        this.archivoZip = file;
        this.nombreArchivo = file.name;
        this.mensaje = '';
        this.mensajeError = false;
      } else {
        this.mensaje = '⚠️ Solo se aceptan archivos ZIP';
        this.mensajeError = true;
      }
    }
  }

  // ========== NUEVO: descargar ZIP con las entregas pendientes de la tarea seleccionada ==========
  descargarEntregasZip() {
    if (!this.tareaSeleccionadaMasiva) {
      alert('⚠️ Selecciona una tarea primero');
      return;
    }

    this.descargandoEntregas = true;

    this.api.descargarEntregasZip(this.tareaSeleccionadaMasiva).subscribe({
      next: (response) => {
        this.descargandoEntregas = false;
        const blob = new Blob([response], { type: 'application/zip' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;

        const tarea = this.tareas.find(t => t._id === this.tareaSeleccionadaMasiva);
        const nombreTarea = tarea?.titulo || 'entregas';
        a.download = `entregas_${nombreTarea.replace(/\s/g, '_')}.zip`;

        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: async (error) => {
        this.descargandoEntregas = false;
        // El error viene como blob, hay que leerlo para mostrar el mensaje real
        if (error.error instanceof Blob) {
          const texto = await error.error.text();
          try {
            const json = JSON.parse(texto);
            alert('❌ ' + (json.error || 'Error al descargar las entregas'));
          } catch {
            alert('❌ Error al descargar las entregas');
          }
        } else {
          alert('❌ ' + (error.error?.error || 'Error al descargar las entregas'));
        }
      }
    });
  }

  calificarMasiva() {
    if (!this.tareaSeleccionadaMasiva) {
      this.mensaje = '⚠️ Selecciona una tarea';
      this.mensajeError = true;
      return;
    }
    if (!this.archivoZip) {
      this.mensaje = '⚠️ Selecciona un archivo ZIP';
      this.mensajeError = true;
      return;
    }

    this.loading = true;
    this.mensaje = '';
    this.mensajeError = false;
    this.resultadosMasivos = [];
    this.mostrarResultadosMasivos = false;

    const formData = new FormData();
    formData.append('zip', this.archivoZip);
    formData.append('tareaId', this.tareaSeleccionadaMasiva);

    this.api.calificarMasiva(formData).subscribe({
      next: (response) => {
        this.resultadosMasivos = response.resultados;
        this.mostrarResultadosMasivos = true;
        this.loading = false;
        this.mensaje = '✅ Calificación masiva completada correctamente';
        this.mensajeError = false;
        this.archivoZip = null;
        this.nombreArchivo = '';
        const fileInput = document.getElementById('fileInputMasivo') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      },
      error: (error) => {
        console.error('Error:', error);
        this.mensaje = error.error?.error || '❌ Error al calificar masivamente';
        this.mensajeError = true;
        this.loading = false;
      }
    });
  }

  // ==========================================
  // ========== EXPORTAR NOTAS ==========
  // ==========================================

  exportarNotas() {
    const tareaId = this.tabActivo === 'individual'
      ? this.tareaSeleccionadaIndividual
      : this.tareaSeleccionadaMasiva;

    if (!tareaId) {
      alert('⚠️ Primero selecciona una tarea');
      return;
    }

    this.loading = true;
    this.api.exportarNotas(tareaId).subscribe({
      next: (response) => {
        const blob = new Blob([response], { type: 'application/vnd.ms-excel' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;

        const tarea = this.tareas.find(t => t._id === tareaId);
        const nombreTarea = tarea?.titulo || 'notas';
        a.download = `notas_${nombreTarea.replace(/\s/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;

        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        alert('❌ Error al exportar notas');
        this.loading = false;
      }
    });
  }

  descargarReporteMasivo() {
    const tareaId = this.tareaSeleccionadaMasiva;
    if (!tareaId) {
      alert('⚠️ Selecciona una tarea primero');
      return;
    }

    this.api.descargarReporte(tareaId).subscribe({
      next: (response) => {
        const blob = new Blob([response], { type: 'application/vnd.ms-excel' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reporte_tarea_${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Error:', error);
        alert('❌ Error al descargar el reporte');
      }
    });
  }

  calcularPromedio(): number {
    if (this.resultadosMasivos.length === 0) return 0;
    const suma = this.resultadosMasivos.reduce((acc, r) => acc + r.nota, 0);
    return suma / this.resultadosMasivos.length;
  }

  contarAprobados(): number {
    return this.resultadosMasivos.filter(r => r.nota >= 7).length;
  }

  contarReprobados(): number {
    return this.resultadosMasivos.filter(r => r.nota < 7).length;
  }
}
