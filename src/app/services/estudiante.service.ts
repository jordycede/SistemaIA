import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tarea, Entrega, Estudiante } from '../models';

@Injectable({
  providedIn: 'root'
})
export class EstudianteService {
  private apiUrl = 'http://localhost:3000/api/estudiante';

  constructor(private http: HttpClient) {}

  // ========== TAREAS ==========
  getTareas(estudianteId: string): Observable<Tarea[]> {
    return this.http.get<Tarea[]>(`${this.apiUrl}/tareas?estudianteId=${estudianteId}`);
  }

  getTareaDetalle(id: string): Observable<Tarea> {
    return this.http.get<Tarea>(`${this.apiUrl}/tareas/${id}`);
  }

  // ========== ENTREGAS ==========
  entregarResumen(data: { tareaId: string; estudianteId: string; resumen: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/entregar`, data);
  }

  // ========== RESULTADOS ==========
  getResultados(estudianteId: string): Observable<Entrega[]> {
    return this.http.get<Entrega[]>(`${this.apiUrl}/resultados?estudianteId=${estudianteId}`);
  }

  getHistorial(estudianteId: string): Observable<{ entregas: Entrega[]; promedio: number; total: number }> {
    return this.http.get<{ entregas: Entrega[]; promedio: number; total: number }>(
      `${this.apiUrl}/historial?estudianteId=${estudianteId}`
    );
  }

  // ========== PERFIL ==========
  getPerfil(estudianteId: string): Observable<Estudiante> {
    return this.http.get<Estudiante>(`${this.apiUrl}/perfil?estudianteId=${estudianteId}`);
  }
}
