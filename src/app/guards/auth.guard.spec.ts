import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';
import { crearAuthMock, usuarioPrueba } from '../../testing/mocks';

describe('authGuard', () => {
  function ejecutarGuard(usuario: typeof usuarioPrueba | null) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: crearAuthMock(usuario) }]
    });
    return TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );
  }

  it('deja pasar a un usuario con sesión', () => {
    expect(ejecutarGuard(usuarioPrueba)).toBe(true);
  });

  it('redirige al login si no hay sesión', () => {
    const resultado = ejecutarGuard(null);
    expect(resultado).toBeInstanceOf(UrlTree);
    expect((resultado as UrlTree).toString()).toBe('/login');
  });
});
