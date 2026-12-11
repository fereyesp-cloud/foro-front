import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  Categoria,
  Comentario,
  ComentarioRequest,
  Tema,
  TemaDetalle,
  TemaRequest
} from '../models/foro.model';

/** Comunicación con ms-foro: categorías, temas y comentarios. */
@Injectable({ providedIn: 'root' })
export class ForoService {
  private http = inject(HttpClient);
  private apiUrl = environment.foroApiUrl;

  listarCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.apiUrl}/categorias`);
  }

  buscarTemas(categoriaId?: number | null, texto?: string | null): Observable<Tema[]> {
    let params = new HttpParams();
    if (categoriaId) {
      params = params.set('categoriaId', categoriaId);
    }
    if (texto?.trim()) {
      params = params.set('texto', texto.trim());
    }
    return this.http.get<Tema[]>(`${this.apiUrl}/temas`, { params });
  }

  obtenerTema(id: number): Observable<TemaDetalle> {
    return this.http.get<TemaDetalle>(`${this.apiUrl}/temas/${id}`);
  }

  crearTema(tema: TemaRequest): Observable<Tema> {
    return this.http.post<Tema>(`${this.apiUrl}/temas`, tema);
  }

  comentar(temaId: number, comentario: ComentarioRequest): Observable<Comentario> {
    return this.http.post<Comentario>(`${this.apiUrl}/temas/${temaId}/comentarios`, comentario);
  }

  /** ms-foro verifica en ms-usuarios el rol del usuario que envía el header X-Usuario-Id. */
  eliminarTema(id: number, usuarioId: number): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/temas/${id}`, {
      headers: { 'X-Usuario-Id': String(usuarioId) }
    });
  }
}
