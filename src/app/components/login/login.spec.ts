import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { Login } from './login';
import { AuthService } from '../../services/auth.service';
import { crearAuthMock, usuarioPrueba } from '../../../testing/mocks';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let component: Login;
  let authMock: ReturnType<typeof crearAuthMock>;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    authMock = crearAuthMock();
    TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), { provide: AuthService, useValue: authMock }]
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('no envía nada si el formulario es inválido y muestra los mensajes', () => {
    component.ingresar();
    fixture.detectChanges();

    expect(authMock.login).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Ingresa un email válido');
    expect(fixture.nativeElement.textContent).toContain('La contraseña es obligatoria');
  });

  it('inicia sesión y va a los temas', () => {
    authMock.login.mockReturnValue(of(usuarioPrueba));
    component.form.setValue({ email: 'juan@foro.cl', password: 'Juan12345' });

    component.ingresar();

    expect(authMock.login).toHaveBeenCalledWith({ email: 'juan@foro.cl', password: 'Juan12345' });
    expect(navigate).toHaveBeenCalledWith(['/temas']);
  });

  it('muestra el error del backend si las credenciales son incorrectas', () => {
    authMock.login.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 401, error: { mensaje: 'Email o contraseña incorrectos' } }))
    );
    component.form.setValue({ email: 'juan@foro.cl', password: 'otra' });

    component.ingresar();
    fixture.detectChanges();

    expect(component.error()).toBe('Email o contraseña incorrectos');
    expect(component.cargando()).toBe(false);
    expect(fixture.nativeElement.querySelector('.error').textContent).toContain('Email o contraseña incorrectos');
    expect(navigate).not.toHaveBeenCalled();
  });
});
