import { HttpErrorResponse } from '@angular/common/http';

/**
 * Convierte un error HTTP en un mensaje para el usuario.
 * Los microservicios responden los errores con el formato del GlobalExceptionHandler:
 * { status, error, mensaje, errores? }
 */
export function mensajeError(err: unknown, porDefecto: string): string {
  if (!(err instanceof HttpErrorResponse)) {
    return porDefecto;
  }
  if (err.status === 0) {
    return 'No se pudo conectar con el servidor';
  }
  const body = err.error as { mensaje?: string; errores?: Record<string, string> } | null;
  if (body?.errores) {
    return Object.values(body.errores).join('. ');
  }
  return body?.mensaje ?? porDefecto;
}
