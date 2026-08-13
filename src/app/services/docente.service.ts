import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Estudiante, Tarea, Entrega } from '../models';

@Injectable({
  providedIn: 'root'
})
export class DocenteService {
  private apiUrl = 'http://localhost:3000/api/docente';

  constructor(private http: HttpClient) {}

  // ========== ESTUDIANTES ==========
  getEstudiantes(): Observable<Estudiante[]> {
    return this.http.get<Estudiante[]>(`${this.apiUrl}/estudiantes`);
  }

  agregarEstudiante(data: Partial<Estudiante>): Observable<any> {
    return this.http.post(`${this.apiUrl}/estudiantes`, data);
  }

  importarEstudiantes(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('archivo', file);
    return this.http.post(`${this.apiUrl}/estudiantes/importar`, formData);
  }

  updateEstudiante(id: string, data: Partial<Estudiante>): Observable<any> {
    return this.http.put(`${this.apiUrl}/estudiantes/${id}`, data);
  }

  deleteEstudiante(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/estudiantes/${id}`);
  }

  // ========== TAREAS ==========
  getTareas(): Observable<Tarea[]> {
    return this.http.get<Tarea[]>(`${this.apiUrl}/tareas`);
  }

  crearTarea(data: Partial<Tarea>): Observable<any> {
    return this.http.post(`${this.apiUrl}/tareas`, data);
  }

  updateTarea(id: string, data: Partial<Tarea>): Observable<any> {
    return this.http.put(`${this.apiUrl}/tareas/${id}`, data);
  }

  deleteTarea(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/tareas/${id}`);
  }

  // ========== CALIFICACIONES ==========
  getEntregasByTarea(tareaId: string): Observable<Entrega[]> {
    return this.http.get<Entrega[]>(`${this.apiUrl}/entregas/${tareaId}`);
  }

  calificarIndividual(data: { tareaId: string; estudianteId: string; resumen: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/calificar/individual`, data);
  }

  calificarMasiva(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/calificar/masiva`, formData);
  }

  // ========== REPORTES ==========
  descargarReporte(tareaId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/reporte/${tareaId}`, {
      responseType: 'blob'
    });
  }

  // ========== ESTADÍSTICAS ==========
  getEstadisticas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/estadisticas`);
  }
}
