import { computed, signal } from '@angular/core';
import { vi } from 'vitest';

import { Usuario } from '../app/models/usuario.model';
import { Categoria, Tema, TemaDetalle } from '../app/models/foro.model';

// Datos de prueba compartidos por los .spec.ts

export const usuarioPrueba: Usuario = {
  id: 3,
  nombre: 'Juan Pérez',
  email: 'juan@foro.cl',
  rol: 'USUARIO',
  activo: true,
  fechaRegistro: '2026-10-29T17:10:19'
};

export const adminPrueba: Usuario = { ...usuarioPrueba, id: 1, nombre: 'Fernando Admin', rol: 'ADMIN' };

export const categoriasPrueba: Categoria[] = [
  { id: 6, nombre: 'Tecnología' },
  { id: 8, nombre: 'TCG' }
];

export const temaPrueba: Tema = {
  id: 1,
  titulo: '¿Vale la pena la nueva expansión?',
  contenido: 'Quería saber qué opinan de las cartas nuevas.',
  autorId: 3,
  fechaCreacion: '2026-10-31T11:00:00',
  categoriaId: 8,
  categoriaNombre: 'TCG'
};

export const detallePrueba: TemaDetalle = {
  tema: temaPrueba,
  comentarios: [{ id: 1, contenido: 'Yo creo que sí.', autorId: 1, fechaCreacion: '2026-10-31T12:00:00' }]
};

/** AuthService falso: la prueba decide qué usuario tiene la sesión iniciada. */
export function crearAuthMock(usuarioInicial: Usuario | null = null) {
  const usuario = signal<Usuario | null>(usuarioInicial);
  return {
    usuario,
    estaLogueado: computed(() => usuario() !== null),
    login: vi.fn(),
    registrar: vi.fn(),
    logout: vi.fn(),
    puedeEliminar: vi.fn().mockReturnValue(false)
  };
}

/** ForoService falso: cada método es un espía que la prueba programa. */
export function crearForoMock() {
  return {
    listarCategorias: vi.fn(),
    buscarTemas: vi.fn(),
    obtenerTema: vi.fn(),
    crearTema: vi.fn(),
    comentar: vi.fn(),
    eliminarTema: vi.fn()
  };
}
