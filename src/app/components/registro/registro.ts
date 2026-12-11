import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { mensajeError } from '../../utils/error';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-registro',
  templateUrl: './registro.html',
})
export class Registro {
  private auth = inject(AuthService);

  readonly error = signal('');
  readonly exito = signal(false);

  // Mismas reglas que el UsuarioRequestDTO de ms-usuarios
  readonly form = inject(FormBuilder).nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(20)]]
  });

  registrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set('');
    this.auth.registrar(this.form.getRawValue()).subscribe({
      next: () => {
        this.exito.set(true);
        this.form.reset();
      },
      error: err => this.error.set(mensajeError(err, 'No se pudo registrar el usuario'))
    });
  }
}
