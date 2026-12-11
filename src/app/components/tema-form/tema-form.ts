import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Categoria } from '../../models/foro.model';
import { AuthService } from '../../services/auth.service';
import { ForoService } from '../../services/foro.service';
import { mensajeError } from '../../utils/error';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-tema-form',
  templateUrl: './tema-form.html',
})
export class TemaForm implements OnInit {
  private foro = inject(ForoService);
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly categorias = signal<Categoria[]>([]);
  readonly error = signal('');

  // Mismas reglas que el TemaRequestDTO de ms-foro
  readonly form = inject(FormBuilder).group({
    titulo: ['', [Validators.required, Validators.maxLength(100)]],
    contenido: ['', [Validators.required, Validators.maxLength(4000)]],
    categoriaId: [null as number | null, Validators.required]
  });

  ngOnInit(): void {
    this.foro.listarCategorias().subscribe({
      next: data => this.categorias.set(data),
      error: err => this.error.set(mensajeError(err, 'No se pudieron cargar las categorías'))
    });
  }

  publicar(): void {
    const usuario = this.auth.usuario();
    if (!usuario) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set('');
    const { titulo, contenido, categoriaId } = this.form.getRawValue();
    this.foro
      .crearTema({
        titulo: titulo ?? '',
        contenido: contenido ?? '',
        categoriaId: categoriaId as number,
        autorId: usuario.id
      })
      .subscribe({
        next: tema => this.router.navigate(['/temas', tema.id]),
        error: err => this.error.set(mensajeError(err, 'No se pudo publicar el tema'))
      });
  }
}
