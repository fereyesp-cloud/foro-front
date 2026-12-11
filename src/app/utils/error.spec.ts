import { HttpErrorResponse } from '@angular/common/http';

import { mensajeError } from './error';

describe('mensajeError', () => {
  it('usa el mensaje por defecto si no es un error HTTP', () => {
    expect(mensajeError(new Error('x'), 'Por defecto')).toBe('Por defecto');
  });

  it('indica que no hay conexión cuando el status es 0', () => {
    const err = new HttpErrorResponse({ status: 0 });
    expect(mensajeError(err, 'Por defecto')).toBe('No se pudo conectar con el servidor');
  });

  it('usa el campo "mensaje" que envía el backend', () => {
    const err = new HttpErrorResponse({ status: 409, error: { mensaje: 'El email ya está registrado' } });
    expect(mensajeError(err, 'Por defecto')).toBe('El email ya está registrado');
  });

  it('une los errores de validación por campo', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: { mensaje: 'Error de validación', errores: { nombre: 'El nombre es obligatorio', email: 'Email inválido' } }
    });
    expect(mensajeError(err, 'Por defecto')).toBe('El nombre es obligatorio. Email inválido');
  });

  it('usa el mensaje por defecto si el backend no envía cuerpo', () => {
    const err = new HttpErrorResponse({ status: 500, error: null });
    expect(mensajeError(err, 'Por defecto')).toBe('Por defecto');
  });
});
