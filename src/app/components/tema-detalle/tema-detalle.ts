import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { TemaDetalle as Detalle } from '../../models/foro.model';
import { AuthService } from '../../services/auth.service';
import { ForoService } from '../../services/foro.service';
import { mensajeError } from '../../utils/error';

@Component({
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  selector: 'app-tema-detalle',
  templateUrl: './tema-detalle.html',
})
export class TemaDetalle implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private foro = inject(ForoService);
  readonly auth = inject(AuthService);

  readonly detalle = signal<Detalle | null>(null);
  readonly error = signal('');
  private id = 0;

  readonly comentarioForm = inject(FormBuilder).nonNullable.group({
    contenido: ['', [Validators.required, Validators.maxLength(2000)]]
  });

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.cargar();
  }

  cargar(): void {
    this.foro.obtenerTema(this.id).subscribe({
      next: data => this.detalle.set(data),
      error: err => this.error.set(mensajeError(err, 'No se encontró el tema'))
    });
  }

  comentar(): void {
    const usuario = this.auth.usuario();
    if (!usuario) {
      return;
    }
    if (this.comentarioForm.invalid) {
      this.comentarioForm.markAllAsTouched();
      return;
    }
    this.error.set('');
    const { contenido } = this.comentarioForm.getRawValue();
    this.foro.comentar(this.id, { contenido, autorId: usuario.id }).subscribe({
      next: () => {
        this.comentarioForm.reset();
        this.cargar();
      },
      error: err => this.error.set(mensajeError(err, 'No se pudo publicar el comentario'))
    });
  }

  eliminar(): void {
    const usuario = this.auth.usuario();
    if (!usuario || !confirm('¿Eliminar este tema y todos sus comentarios?')) {
      return;
    }
    this.foro.eliminarTema(this.id, usuario.id).subscribe({
      next: () => this.router.navigate(['/temas']),
      error: err => this.error.set(mensajeError(err, 'No se pudo eliminar el tema'))
    });
  }
}
