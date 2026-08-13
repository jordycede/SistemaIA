import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {  // <-- Asegúrate que tenga 'export'

  constructor(private router: Router) {}

  // Guardar usuario en localStorage
  setUser(user: any): void {
    localStorage.setItem('usuario', JSON.stringify(user));
  }

  // Guardar token
  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  // Obtener token
  getToken(): string {
    return localStorage.getItem('token') || '';
  }

  // Obtener usuario
  getUser(): any {
    const user = localStorage.getItem('usuario');
    return user ? JSON.parse(user) : null;
  }

  // Obtener rol del usuario
  getRol(): string {
    const user = this.getUser();
    return user ? user.rol : '';
  }

  // Obtener ID del usuario
  getUserId(): string {
    const user = this.getUser();
    return user ? user.id : '';
  }

  // Verificar si está autenticado
  isAuthenticated(): boolean {
    return !!this.getUser() && !!this.getToken();
  }

  // Verificar si es admin
  isAdmin(): boolean {
    return this.getRol() === 'admin';
  }

  // Verificar si es docente
  isDocente(): boolean {
    return this.getRol() === 'docente';
  }

  // Verificar si es estudiante
  isEstudiante(): boolean {
    return this.getRol() === 'estudiante';
  }

  // Cerrar sesión
  logout(): void {
    localStorage.removeItem('usuario');
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
