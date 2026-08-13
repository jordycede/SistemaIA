import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-configuracion-sistema',
  templateUrl: './configuracion-sistema.component.html',
  styleUrls: ['./configuracion-sistema.component.css'],
  standalone: false
})
export class ConfiguracionSistemaComponent implements OnInit {
  apiKey: string = '';
  modeloSeleccionado: string = 'gemini-2.5-flash';
  tieneApiKey: boolean = false;
  apiKeyPreview: string = '';
  loading: boolean = false;
  mensaje: string = '';
  mensajeError: boolean = false;

  modelosGemini = [
    { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Recomendado)' },
    { value: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite (Más rápido y económico)' },
    { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Más potente)' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.cargarConfiguracion();
  }

  cargarConfiguracion() {
    this.loading = true;
    this.api.getConfiguracionSistema().subscribe({
      next: (response: any) => {
        this.tieneApiKey = response.tieneApiKey;
        this.modeloSeleccionado = response.modeloGeminiDefault || 'gemini-2.5-flash';
        this.apiKeyPreview = response.apiKeyPreview || '';
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error al cargar configuración del sistema:', error);
        this.mensaje = '❌ Error al cargar la configuración';
        this.mensajeError = true;
        this.loading = false;
      }
    });
  }

  guardarConfiguracion() {
    const apiKeyParaGuardar = this.apiKey.trim() !== '' ? this.apiKey.trim() : null;

    this.loading = true;
    this.mensaje = '';
    this.mensajeError = false;

    this.api.guardarConfiguracionSistema({
      apiKeyGeminiDefault: apiKeyParaGuardar,
      modeloGeminiDefault: this.modeloSeleccionado
    }).subscribe({
      next: (response: any) => {
        this.tieneApiKey = response.tieneApiKey;
        this.mensaje = '✅ ' + response.mensaje;
        this.mensajeError = false;
        this.loading = false;
        this.apiKey = '';
        this.cargarConfiguracion();
      },
      error: (error: any) => {
        console.error('Error al guardar configuración del sistema:', error);
        this.mensaje = '❌ Error al guardar: ' + (error.error?.error || 'Intenta de nuevo');
        this.mensajeError = true;
        this.loading = false;
      }
    });
  }

  eliminarApiKey() {
    if (!confirm('¿Estás seguro de eliminar la API Key por defecto del sistema?')) {
      return;
    }

    this.loading = true;
    this.api.guardarConfiguracionSistema({
      apiKeyGeminiDefault: null,
      modeloGeminiDefault: this.modeloSeleccionado
    }).subscribe({
      next: () => {
        this.tieneApiKey = false;
        this.apiKeyPreview = '';
        this.apiKey = '';
        this.mensaje = '✅ API Key por defecto eliminada correctamente';
        this.mensajeError = false;
        this.loading = false;
      },
      error: (error: any) => {
        this.mensaje = '❌ Error al eliminar: ' + (error.error?.error || 'Intenta de nuevo');
        this.mensajeError = true;
        this.loading = false;
      }
    });
  }
}
