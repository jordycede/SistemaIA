import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  standalone: false
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  error: string = '';
  loading: boolean = false;

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private router: Router
  ) {}

  async login() {
    if (!this.email || !this.password) {
      this.error = '⚠️ Completa todos los campos';
      return;
    }

    this.loading = true;
    this.error = '';

    try {
      const response = await this.api.login(this.email, this.password).toPromise();

      // ✅ Guardar el token directamente en localStorage
      localStorage.setItem('token', response.token);

      // ✅ Guardar usuario
      this.auth.setUser(response);

      // ✅ Redirigir según rol
      const user = this.auth.getUser();
      if (user?.rol === 'admin') {
        this.router.navigate(['/admin']);
      } else if (user?.rol === 'docente') {
        this.router.navigate(['/docente']);
      } else if (user?.rol === 'estudiante') {
        this.router.navigate(['/estudiante']);
      }

    } catch (error: any) {
      this.error = error.error?.error || '❌ Error al iniciar sesión';
    } finally {
      this.loading = false;
    }
  }
}
