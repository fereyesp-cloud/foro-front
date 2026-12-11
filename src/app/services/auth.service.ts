import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import { LoginRequest, RegistroRequest, Usuario } from '../models/usuario.model';

const CLAVE_SESION = 'foro_usuario';

/**
 * Maneja la sesión: habla con ms-usuarios (login y registro) y guarda
 * el usuario que inició sesión, para saber quién publica, comenta o elimina.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = environment.usuariosApiUrl;

  private usuarioActual = signal<Usuario | null>(this.leerSesion());

  readonly usuario = this.usuarioActual.asReadonly();
  readonly estaLogueado = computed(() => this.usuarioActual() !== null);

  login(datos: LoginRequest): Observable<Usuario> {
    return this.http
      .post<Usuario>(`${this.apiUrl}/auth/login`, datos)
      .pipe(tap(usuario => this.guardarSesion(usuario)));
  }

  registrar(datos: RegistroRequest): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.apiUrl}/usuarios`, datos);
  }

  logout(): void {
    this.usuarioActual.set(null);
    localStorage.removeItem(CLAVE_SESION);
  }

  /** El autor de un tema puede eliminarlo; un ADMIN o MODERADOR puede eliminar cualquiera. */
  puedeEliminar(autorId: number): boolean {
    const usuario = this.usuarioActual();
    if (!usuario) {
      return false;
    }
    return usuario.id === autorId || usuario.rol === 'ADMIN' || usuario.rol === 'MODERADOR';
  }

  private guardarSesion(usuario: Usuario): void {
    this.usuarioActual.set(usuario);
    localStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
  }

  private leerSesion(): Usuario | null {
    try {
      const guardado = localStorage.getItem(CLAVE_SESION);
      return guardado ? (JSON.parse(guardado) as Usuario) : null;
    } catch {
      return null;
    }
  }
}
