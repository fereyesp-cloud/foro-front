import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { App } from './app';
import { AuthService } from './services/auth.service';
import { crearAuthMock, usuarioPrueba } from '../testing/mocks';

describe('App', () => {
  function crear(usuario: typeof usuarioPrueba | null) {
    const authMock = crearAuthMock(usuario);
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), { provide: AuthService, useValue: authMock }]
    });
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    return { fixture, authMock };
  }

  it('muestra "Ingresar" y "Registrarse" sin sesión', () => {
    const { fixture } = crear(null);
    const texto = fixture.nativeElement.textContent;
    expect(texto).toContain('Foro DUOC');
    expect(texto).toContain('Ingresar');
    expect(texto).toContain('Registrarse');
  });

  it('muestra el nombre y el rol del usuario con sesión', () => {
    const { fixture } = crear(usuarioPrueba);
    expect(fixture.nativeElement.textContent).toContain('Juan Pérez (USUARIO)');
  });

  it('"Salir" cierra la sesión y vuelve a los temas', () => {
    const { fixture, authMock } = crear(usuarioPrueba);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture.nativeElement.querySelector('button').click();

    expect(authMock.logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/temas']);
  });
});
