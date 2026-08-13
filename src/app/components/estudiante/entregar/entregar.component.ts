import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-entregar',
  templateUrl: './entregar.component.html',
  styleUrls: ['./entregar.component.css'],
  standalone: false
})
export class EntregarComponent implements OnInit {
  tareaId: string = '';
  tarea: any = null;
  resumen: string = '';
  loading: boolean = false;
  entregado: boolean = false;
  mensaje: string = '';
  estudianteId: string = '';
  fechaActual: string = '';
  tareasPendientes: number = 0;

  entregaActual: any = null;
  urlBackend: string = 'http://localhost:3000';

  archivoSeleccionado: File | null = null;
  procesandoArchivo: boolean = false;
  mensajeArchivo: string = '';
  mensajeArchivoError: boolean = false;
  dragOver: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private auth: AuthService,
    private router: Router,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit() {
    this.tareaId = this.route.snapshot.paramMap.get('id') || '';
    const usuario = this.auth.getUser();
    if (usuario) {
      this.estudianteId = usuario.id;
    }

    this.fechaActual = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    if (this.tareaId) {
      this.cargarTarea();
    }

    this.calcularTareasPendientes();
  }

  calcularTareasPendientes() {
    if (!this.estudianteId) return;

    this.api.getTareasEstudiante(this.estudianteId).subscribe({
      next: (tareas) => {
        this.api.getResultados(this.estudianteId).subscribe({
          next: (entregas) => {
            const tareasIdsConEntrega = entregas.map((e: any) => e.tareaId?._id || e.tareaId);
            this.tareasPendientes = tareas.filter(
              (t: any) => t.activa && !tareasIdsConEntrega.includes(t._id) && !this.isVencida(t.fechaLimite)
            ).length;
          },
          error: () => {
            this.tareasPendientes = 0;
          }
        });
      },
      error: () => {
        this.tareasPendientes = 0;
      }
    });
  }

  cargarTarea() {
    this.loading = true;
    this.api.getTareaDetalle(this.tareaId).subscribe({
      next: (data) => {
        this.tarea = data;
        this.loading = false;
        this.verificarEntrega();
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('❌ Error al cargar la tarea');
      }
    });
  }

  verificarEntrega() {
    this.api.getResultados(this.estudianteId).subscribe({
      next: (data) => {
        const entrega = data.find(
          (e: any) => e.tareaId?._id === this.tareaId || e.tareaId === this.tareaId
        );
        if (entrega) {
          this.entregado = true;
          this.entregaActual = entrega;
          this.mensaje = entrega.nota !== null
            ? '✅ Ya has entregado esta tarea y fue calificada'
            : '⏳ Ya has entregado esta tarea, tu docente aún no la ha calificado';
        }
      },
      error: (error) => {
        console.error('Error:', error);
      }
    });
  }

  entregarResumen() {
    if (!this.resumen || this.resumen.trim().length === 0) {
      alert('⚠️ Escribe un resumen antes de entregar');
      return;
    }

    if (this.resumen.trim().length < 50) {
      alert('⚠️ El resumen debe tener al menos 50 caracteres');
      return;
    }

    this.loading = true;
    const data = {
      tareaId: this.tareaId,
      estudianteId: this.estudianteId,
      resumen: this.resumen
    };

    this.api.entregarResumen(data).subscribe({
      next: (response) => {
        this.loading = false;
        this.entregado = true;
        this.entregaActual = response.entrega;
        this.mensaje = '⏳ Resumen entregado. Tu docente lo calificará pronto.';
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('❌ Error al entregar el resumen: ' + (error.error?.error || 'Error desconocido'));
      }
    });
  }

  volver() {
    this.router.navigate(['/estudiante/tareas']);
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

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.archivoSeleccionado = file;
      this.mensajeArchivo = '';
      this.mensajeArchivoError = false;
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
      const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
      if (validTypes.includes(file.type)) {
        this.archivoSeleccionado = file;
        this.mensajeArchivo = '';
        this.mensajeArchivoError = false;
      } else {
        this.mensajeArchivo = '⚠️ Solo se permiten archivos PDF o Word (.docx)';
        this.mensajeArchivoError = true;
      }
    }
  }

  eliminarArchivo() {
    this.archivoSeleccionado = null;
    this.mensajeArchivo = '';
    this.mensajeArchivoError = false;
    const input = document.getElementById('fileInput') as HTMLInputElement;
    if (input) input.value = '';
  }

  procesarArchivo() {
    if (!this.archivoSeleccionado) {
      this.mensajeArchivo = '⚠️ Selecciona un archivo primero';
      this.mensajeArchivoError = true;
      return;
    }

    if (!this.tarea?.activa) {
      this.mensajeArchivo = '⚠️ Esta tarea no está activa';
      this.mensajeArchivoError = true;
      return;
    }

    if (this.isVencida(this.tarea.fechaLimite)) {
      this.mensajeArchivo = '⚠️ La fecha límite de entrega ha pasado';
      this.mensajeArchivoError = true;
      return;
    }

    this.procesandoArchivo = true;
    this.mensajeArchivo = '📤 Subiendo archivo...';
    this.mensajeArchivoError = false;

    const formData = new FormData();
    formData.append('archivo', this.archivoSeleccionado);
    formData.append('tareaId', this.tareaId);
    formData.append('estudianteId', this.estudianteId);

    this.api.entregarConArchivo(formData).subscribe({
      next: (response: any) => {
        this.procesandoArchivo = false;
        this.mensajeArchivo = '✅ ' + response.mensaje;
        this.mensajeArchivoError = false;
        this.entregado = true;
        this.entregaActual = response.entrega;
        this.mensaje = '⏳ Archivo entregado. Tu docente lo calificará pronto.';
      },
      error: (error) => {
        this.procesandoArchivo = false;
        this.mensajeArchivo = '❌ Error: ' + (error.error?.error || 'Error al procesar el archivo');
        this.mensajeArchivoError = true;
        console.error('Error procesando archivo:', error);
      }
    });
  }

  // ========== NUEVO: helpers para visor de documento ==========

  // Detecta si el archivo entregado es PDF (se puede previsualizar embebido en el navegador)
  esPDF(nombreArchivo: string): boolean {
    if (!nombreArchivo) return false;
    return nombreArchivo.toLowerCase().endsWith('.pdf');
  }

  // Detecta si es Word (no se puede previsualizar embebido, solo descargar/abrir)
  esWord(nombreArchivo: string): boolean {
    if (!nombreArchivo) return false;
    const nombre = nombreArchivo.toLowerCase();
    return nombre.endsWith('.doc') || nombre.endsWith('.docx');
  }

  // URL completa del archivo en el backend
  getUrlArchivo(archivoUrl: string): string {
    return this.urlBackend + archivoUrl;
  }

  // URL "segura" para poder usarla dentro de un <iframe> (Angular bloquea URLs sin esto)
  getUrlSeguraIframe(archivoUrl: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.urlBackend + archivoUrl);
  }
}
