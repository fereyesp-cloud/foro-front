import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ForoService } from './foro.service';
import { environment } from '../../environments/environment';
import { categoriasPrueba, detallePrueba, temaPrueba } from '../../testing/mocks';

describe('ForoService', () => {
  let service: ForoService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.foroApiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ForoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('listarCategorias() hace GET a /categorias', () => {
    let resultado;
    service.listarCategorias().subscribe(data => (resultado = data));

    const req = httpMock.expectOne(`${apiUrl}/categorias`);
    expect(req.request.method).toBe('GET');
    req.flush(categoriasPrueba);

    expect(resultado).toEqual(categoriasPrueba);
  });

  it('buscarTemas() sin filtros no envía parámetros', () => {
    service.buscarTemas().subscribe();

    const req = httpMock.expectOne(r => r.url === `${apiUrl}/temas`);
    expect(req.request.params.keys()).toEqual([]);
    req.flush([temaPrueba]);
  });

  it('buscarTemas() envía categoriaId y el texto sin espacios', () => {
    service.buscarTemas(8, '  expansión  ').subscribe();

    const req = httpMock.expectOne(r => r.url === `${apiUrl}/temas`);
    expect(req.request.params.get('categoriaId')).toBe('8');
    expect(req.request.params.get('texto')).toBe('expansión');
    req.flush([]);
  });

  it('buscarTemas() ignora un texto en blanco', () => {
    service.buscarTemas(null, '   ').subscribe();

    const req = httpMock.expectOne(r => r.url === `${apiUrl}/temas`);
    expect(req.request.params.has('texto')).toBe(false);
    req.flush([]);
  });

  it('obtenerTema() hace GET a /temas/{id}', () => {
    let resultado;
    service.obtenerTema(1).subscribe(data => (resultado = data));

    httpMock.expectOne(`${apiUrl}/temas/1`).flush(detallePrueba);

    expect(resultado).toEqual(detallePrueba);
  });

  it('crearTema() hace POST con el tema en el body', () => {
    const nuevo = { titulo: 'Hola', contenido: 'Texto', autorId: 3, categoriaId: 8 };
    service.crearTema(nuevo).subscribe();

    const req = httpMock.expectOne(`${apiUrl}/temas`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(nuevo);
    req.flush(temaPrueba);
  });

  it('comentar() hace POST a /temas/{id}/comentarios', () => {
    const comentario = { contenido: 'Buen tema', autorId: 3 };
    service.comentar(1, comentario).subscribe();

    const req = httpMock.expectOne(`${apiUrl}/temas/1/comentarios`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(comentario);
    req.flush({ id: 9, ...comentario, fechaCreacion: '2026-11-01T10:00:00' });
  });

  it('eliminarTema() hace DELETE con el header X-Usuario-Id', () => {
    service.eliminarTema(1, 3).subscribe();

    const req = httpMock.expectOne(`${apiUrl}/temas/1`);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.headers.get('X-Usuario-Id')).toBe('3');
    req.flush({ mensaje: 'Tema eliminado' });
  });
});
