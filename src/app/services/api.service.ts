import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  // ====================================================
  // ========== AUTH ==========
  // ====================================================
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, { email, password });
  }

  // ====================================================
  // ========== ADMIN ==========
  // ====================================================
  getAdminDashboard(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/dashboard`);
  }

  getDepartamentos(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/departamentos`);
  }

  crearDepartamento(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/departamentos`, data);
  }

  updateDepartamento(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/departamentos/${id}`, data);
  }

  deleteDepartamento(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/departamentos/${id}`);
  }

  getAsignaturas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/asignaturas`);
  }

  crearAsignatura(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/asignaturas`, data);
  }

  updateAsignatura(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/asignaturas/${id}`, data);
  }

  deleteAsignatura(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/asignaturas/${id}`);
  }

  getDocentes(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/docentes`);
  }

  registrarDocente(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/docentes`, data);
  }

  updateDocente(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/docentes/${id}`, data);
  }

  deleteDocente(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/docentes/${id}`);
  }

  getConfiguracionSistema(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/configuracion`);
  }

  guardarConfiguracionSistema(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/configuracion`, data);
  }

  // ====================================================
  // ========== DOCENTE ==========
  // ====================================================

  getEstudiantes(): Observable<any> {
    return this.http.get(`${this.apiUrl}/docente/estudiantes`);
  }

  agregarEstudiante(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/docente/estudiantes`, data);
  }

  importarEstudiantes(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('archivo', file);
    return this.http.post(`${this.apiUrl}/docente/estudiantes/importar`, formData);
  }

  updateEstudiante(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/docente/estudiantes/${id}`, data);
  }

  deleteEstudiante(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/docente/estudiantes/${id}`);
  }

  exportarNotas(tareaId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/docente/exportar-notas/${tareaId}`, {
      responseType: 'blob'
    });
  }

  getTareasDocente(): Observable<any> {
    return this.http.get(`${this.apiUrl}/docente/tareas`);
  }

  crearTarea(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/docente/tareas`, data);
  }

  updateTarea(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/docente/tareas/${id}`, data);
  }

  deleteTarea(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/docente/tareas/${id}`);
  }

  getEntregasByTarea(tareaId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/docente/entregas/${tareaId}`);
  }

  calificarIndividual(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/docente/calificar/individual`, data);
  }

  calificarMasiva(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/docente/calificar/masiva`, formData);
  }

  descargarReporte(tareaId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/docente/reporte/${tareaId}`, {
      responseType: 'blob'
    });
  }

  descargarInformeIndividual(tareaId: string, estudianteId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/docente/informe-individual/${tareaId}/${estudianteId}`, {
      responseType: 'blob'
    });
  }

  // ========== NUEVO: descargar ZIP con las entregas pendientes de una tarea ==========
  descargarEntregasZip(tareaId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/docente/descargar-entregas/${tareaId}`, {
      responseType: 'blob'
    });
  }

  getEstadisticasDocente(): Observable<any> {
    return this.http.get(`${this.apiUrl}/docente/estadisticas`);
  }

  // ====================================================
  // ========== PROCESAR PDF ==========
  // ====================================================
  procesarPDF(formData: FormData): Observable<any> {
    const token = localStorage.getItem('token');

    return this.http.post(`${this.apiUrl}/docente/procesar-pdf`, formData, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  }

  // ====================================================
  // ========== ESTUDIANTE ==========
  // ====================================================

  getTareasEstudiante(estudianteId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/estudiante/tareas?estudianteId=${estudianteId}`);
  }

  getTareaDetalle(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/estudiante/tareas/${id}`);
  }

  entregarResumen(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/estudiante/entregar`, data);
  }

  entregarConArchivo(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/estudiante/entregar-archivo`, formData);
  }

  eliminarEntrega(entregaId: string, estudianteId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/estudiante/entrega/${entregaId}?estudianteId=${estudianteId}`);
  }

  getResultados(estudianteId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/estudiante/resultados?estudianteId=${estudianteId}`);
  }

  getHistorial(estudianteId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/estudiante/historial?estudianteId=${estudianteId}`);
  }

  getPerfil(estudianteId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/estudiante/perfil?estudianteId=${estudianteId}`);
  }

  // ====================================================
  // ========== CONFIGURACIÓN GEMINI ==========
  // ====================================================

  getConfiguracionGemini(docenteId: string): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.get(`${this.apiUrl}/docente/configuracion-gemini?docenteId=${docenteId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  }

  guardarConfiguracionGemini(data: any): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.post(`${this.apiUrl}/docente/configuracion-gemini`, data, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  }

  probarConexionGemini(data: any): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.post(`${this.apiUrl}/docente/probar-gemini`, data, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  }
}
