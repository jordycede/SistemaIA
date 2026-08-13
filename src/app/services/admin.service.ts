import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Departamento, Asignatura, Usuario } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:3000/api/admin';

  constructor(private http: HttpClient) {}

  // ========== DASHBOARD ==========
  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/dashboard`);
  }

  // ========== DEPARTAMENTOS ==========
  getDepartamentos(): Observable<Departamento[]> {
    return this.http.get<Departamento[]>(`${this.apiUrl}/departamentos`);
  }

  crearDepartamento(data: Partial<Departamento>): Observable<any> {
    return this.http.post(`${this.apiUrl}/departamentos`, data);
  }

  updateDepartamento(id: string, data: Partial<Departamento>): Observable<any> {
    return this.http.put(`${this.apiUrl}/departamentos/${id}`, data);
  }

  deleteDepartamento(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/departamentos/${id}`);
  }

  // ========== ASIGNATURAS ==========
  getAsignaturas(): Observable<Asignatura[]> {
    return this.http.get<Asignatura[]>(`${this.apiUrl}/asignaturas`);
  }

  crearAsignatura(data: Partial<Asignatura>): Observable<any> {
    return this.http.post(`${this.apiUrl}/asignaturas`, data);
  }

  updateAsignatura(id: string, data: Partial<Asignatura>): Observable<any> {
    return this.http.put(`${this.apiUrl}/asignaturas/${id}`, data);
  }

  deleteAsignatura(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/asignaturas/${id}`);
  }

  // ========== DOCENTES ==========
  getDocentes(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.apiUrl}/docentes`);
  }

  registrarDocente(data: Partial<Usuario>): Observable<any> {
    return this.http.post(`${this.apiUrl}/docentes`, data);
  }

  updateDocente(id: string, data: Partial<Usuario>): Observable<any> {
    return this.http.put(`${this.apiUrl}/docentes/${id}`, data);
  }

  deleteDocente(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/docentes/${id}`);
  }
}
