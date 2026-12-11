import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Categoria, Tema } from '../../models/foro.model';
import { AuthService } from '../../services/auth.service';
import { ForoService } from '../../services/foro.service';
import { mensajeError } from '../../utils/error';

@Component({
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  selector: 'app-temas',
  templateUrl: './temas.html',
})
export class Temas implements OnInit {
  private foro = inject(ForoService);
  readonly auth = inject(AuthService);

  readonly categorias = signal<Categoria[]>([]);
  readonly temas = signal<Tema[]>([]);
  readonly error = signal('');

  readonly filtros = inject(FormBuilder).group({
    categoriaId: [null as number | null],
    texto: ['']
  });

  ngOnInit(): void {
    this.foro.listarCategorias().subscribe({
      next: data => this.categorias.set(data),
      error: err => this.error.set(mensajeError(err, 'No se pudieron cargar las categorías'))
    });
    this.buscar();
  }

  buscar(): void {
    const { categoriaId, texto } = this.filtros.getRawValue();
    this.foro.buscarTemas(categoriaId, texto).subscribe({
      next: data => this.temas.set(data),
      error: err => this.error.set(mensajeError(err, 'No se pudieron cargar los temas'))
    });
  }

  limpiar(): void {
    this.filtros.reset({ categoriaId: null, texto: '' });
    this.buscar();
  }
}
