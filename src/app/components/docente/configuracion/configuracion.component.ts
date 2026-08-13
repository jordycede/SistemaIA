import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-configuracion',
  templateUrl: './configuracion.component.html',
  styleUrls: ['./configuracion.component.css'],
  standalone: false
})
export class ConfiguracionComponent implements OnInit {
  // ========== PROPIEDADES ==========
  apiKey: string = '';
  modeloSeleccionado: string = 'gemini-2.5-flash';
  tieneApiKey: boolean = false;
  apiKeyPreview: string = '';
  loading: boolean = false;
  mensaje: string = '';
  mensajeError: boolean = false;
  docenteId: string = '';
  nombre: string = '';
  email: string = '';

  // Modelos disponibles (sin prefijo "models/", debe coincidir con el backend)
  modelosGemini = [
    { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Recomendado)' },
    { value: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite (Más rápido y económico)' },
    { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Más potente)' }
  ];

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
      this.nombre = usuario.nombre;
      this.email = usuario.email;
    }
    this.cargarConfiguracion();
  }

  // Cargar configuración actual
  cargarConfiguracion() {
    this.loading = true;
    this.api.getConfiguracionGemini(this.docenteId).subscribe({
      next: (response: any) => {
        this.tieneApiKey = response.tieneApiKey;
        this.modeloSeleccionado = response.modeloGemini || 'gemini-2.5-flash';
        this.apiKeyPreview = response.apiKeyPreview || '';
        this.nombre = response.nombre;
        this.email = response.email;
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error al cargar configuración:', error);
        this.mensaje = '❌ Error al cargar la configuración';
        this.mensajeError = true;
        this.loading = false;
      }
    });
  }

  // Guardar configuración
  guardarConfiguracion() {
    const apiKeyParaGuardar = this.apiKey.trim() !== '' ? this.apiKey.trim() : null;

    this.loading = true;
    this.mensaje = '';
    this.mensajeError = false;

    this.api.guardarConfiguracionGemini({
      docenteId: this.docenteId,
      apiKeyGemini: apiKeyParaGuardar,
      modeloGemini: this.modeloSeleccionado
    }).subscribe({
      next: (response: any) => {
        this.tieneApiKey = response.tieneApiKey;
        this.mensaje = '✅ ' + response.mensaje;
        this.mensajeError = false;
        this.loading = false;
        this.apiKey = '';

        if (this.tieneApiKey) {
          this.apiKeyPreview = '••••••••' + this.apiKeyPreview.substring(8);
        } else {
          this.apiKeyPreview = '';
        }
      },
      error: (error: any) => {
        console.error('Error al guardar configuración:', error);
        this.mensaje = '❌ Error al guardar: ' + (error.error?.error || 'Intenta de nuevo');
        this.mensajeError = true;
        this.loading = false;
      }
    });
  }

  // Probar conexión con Gemini
  probarConexion() {
    const clave = this.apiKey.trim() !== '' ? this.apiKey.trim() : undefined;

    this.loading = true;
    this.mensaje = '🔄 Probando conexión con Gemini...';
    this.mensajeError = false;

    this.api.probarConexionGemini({
      docenteId: this.docenteId,
      apiKey: clave,
      modelo: this.modeloSeleccionado
    }).subscribe({
      next: (response: any) => {
        this.mensaje = response.mensaje;
        this.mensajeError = !response.success;
        this.loading = false;

        if (response.success) {
          this.mensaje += ` (Modelo: ${response.modelo})`;
        }
      },
      error: (error: any) => {
        console.error('Error al probar conexión:', error);
        this.mensaje = '❌ Error al probar conexión: ' + (error.error?.mensaje || error.error?.error || 'Intenta de nuevo');
        this.mensajeError = true;
        this.loading = false;
      }
    });
  }

  // Eliminar API Key
  eliminarApiKey() {
    if (!confirm('¿Estás seguro de eliminar tu API Key de Gemini?')) {
      return;
    }

    this.loading = true;
    this.api.guardarConfiguracionGemini({
      docenteId: this.docenteId,
      apiKeyGemini: null,
      modeloGemini: this.modeloSeleccionado
    }).subscribe({
      next: (response: any) => {
        this.tieneApiKey = false;
        this.apiKeyPreview = '';
        this.apiKey = '';
        this.mensaje = '✅ API Key eliminada correctamente';
        this.mensajeError = false;
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error al eliminar API Key:', error);
        this.mensaje = '❌ Error al eliminar: ' + (error.error?.error || 'Intenta de nuevo');
        this.mensajeError = true;
        this.loading = false;
      }
    });
  }
}
