import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';
import { adminPrueba, usuarioPrueba } from '../../testing/mocks';

describe('AuthService', () => {
  let httpMock: HttpTestingController;
  const apiUrl = environment.usuariosApiUrl;

  function crearServicio(): AuthService {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    httpMock = TestBed.inject(HttpTestingController);
    return TestBed.inject(AuthService);
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => httpMock.verify());

  it('parte sin sesión si no hay nada guardado', () => {
    const service = crearServicio();
    expect(service.usuario()).toBeNull();
    expect(service.estaLogueado()).toBe(false);
  });

  it('recupera la sesión guardada en localStorage', () => {
    localStorage.setItem('foro_usuario', JSON.stringify(usuarioPrueba));
    const service = crearServicio();
    expect(service.usuario()).toEqual(usuarioPrueba);
    expect(service.estaLogueado()).toBe(true);
  });

  it('ignora una sesión guardada que no es JSON válido', () => {
    localStorage.setItem('foro_usuario', '{no es json');
    const service = crearServicio();
    expect(service.usuario()).toBeNull();
  });

  it('login() hace POST a /auth/login y guarda la sesión', () => {
    const service = crearServicio();
    service.login({ email: 'juan@foro.cl', password: 'Juan12345' }).subscribe();

    const req = httpMock.expectOne(`${apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'juan@foro.cl', password: 'Juan12345' });
    req.flush(usuarioPrueba);

    expect(service.usuario()).toEqual(usuarioPrueba);
    expect(JSON.parse(localStorage.getItem('foro_usuario')!)).toEqual(usuarioPrueba);
  });

  it('registrar() hace POST a /usuarios sin iniciar sesión', () => {
    const service = crearServicio();
    const datos = { nombre: 'Juan', email: 'juan@foro.cl', password: 'Juan12345' };
    service.registrar(datos).subscribe();

    const req = httpMock.expectOne(`${apiUrl}/usuarios`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush(usuarioPrueba);

    expect(service.estaLogueado()).toBe(false);
  });

  it('logout() borra la sesión', () => {
    localStorage.setItem('foro_usuario', JSON.stringify(usuarioPrueba));
    const service = crearServicio();

    service.logout();

    expect(service.usuario()).toBeNull();
    expect(localStorage.getItem('foro_usuario')).toBeNull();
  });

  describe('puedeEliminar()', () => {
    it('es falso sin sesión', () => {
      expect(crearServicio().puedeEliminar(3)).toBe(false);
    });

    it('es verdadero para el autor del tema', () => {
      localStorage.setItem('foro_usuario', JSON.stringify(usuarioPrueba));
      expect(crearServicio().puedeEliminar(3)).toBe(true);
    });

    it('es falso para un USUARIO que no es el autor', () => {
      localStorage.setItem('foro_usuario', JSON.stringify(usuarioPrueba));
      expect(crearServicio().puedeEliminar(99)).toBe(false);
    });

    it('es verdadero para un ADMIN aunque no sea el autor', () => {
      localStorage.setItem('foro_usuario', JSON.stringify(adminPrueba));
      expect(crearServicio().puedeEliminar(99)).toBe(true);
    });

    it('es verdadero para un MODERADOR aunque no sea el autor', () => {
      localStorage.setItem('foro_usuario', JSON.stringify({ ...usuarioPrueba, id: 5, rol: 'MODERADOR' }));
      expect(crearServicio().puedeEliminar(99)).toBe(true);
    });
  });
});
