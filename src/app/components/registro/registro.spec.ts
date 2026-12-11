import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Registro } from './registro';
import { AuthService } from '../../services/auth.service';
import { crearAuthMock, usuarioPrueba } from '../../../testing/mocks';

describe('Registro', () => {
  let fixture: ComponentFixture<Registro>;
  let component: Registro;
  let authMock: ReturnType<typeof crearAuthMock>;

  const datos = { nombre: 'Juan Pérez', email: 'juan@foro.cl', password: 'Juan12345' };

  beforeEach(() => {
    authMock = crearAuthMock();
    TestBed.configureTestingModule({
      imports: [Registro],
      providers: [provideRouter([]), { provide: AuthService, useValue: authMock }]
    });
    fixture = TestBed.createComponent(Registro);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('no registra si el formulario es inválido', () => {
    component.form.setValue({ ...datos, password: '123' });

    component.registrar();
    fixture.detectChanges();

    expect(authMock.registrar).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('entre 8 y 20 caracteres');
  });

  it('registra al usuario y muestra el mensaje de éxito', () => {
    authMock.registrar.mockReturnValue(of(usuarioPrueba));
    component.form.setValue(datos);

    component.registrar();
    fixture.detectChanges();

    expect(authMock.registrar).toHaveBeenCalledWith(datos);
    expect(component.exito()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Cuenta creada');
  });

  it('muestra el error si el email ya existe', () => {
    authMock.registrar.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje: 'El email ya está registrado' } }))
    );
    component.form.setValue(datos);

    component.registrar();

    expect(component.error()).toBe('El email ya está registrado');
    expect(component.exito()).toBe(false);
  });
});
