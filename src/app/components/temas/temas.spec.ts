import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Temas } from './temas';
import { AuthService } from '../../services/auth.service';
import { ForoService } from '../../services/foro.service';
import { categoriasPrueba, crearAuthMock, crearForoMock, temaPrueba, usuarioPrueba } from '../../../testing/mocks';

describe('Temas', () => {
  let fixture: ComponentFixture<Temas>;
  let component: Temas;
  let foroMock: ReturnType<typeof crearForoMock>;

  function crear(usuario: typeof usuarioPrueba | null = null) {
    TestBed.configureTestingModule({
      imports: [Temas],
      providers: [
        provideRouter([]),
        { provide: ForoService, useValue: foroMock },
        { provide: AuthService, useValue: crearAuthMock(usuario) }
      ]
    });
    fixture = TestBed.createComponent(Temas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(() => {
    foroMock = crearForoMock();
    foroMock.listarCategorias.mockReturnValue(of(categoriasPrueba));
    foroMock.buscarTemas.mockReturnValue(of([temaPrueba]));
  });

  it('carga las categorías y los temas al iniciar', () => {
    crear();

    expect(component.categorias()).toEqual(categoriasPrueba);
    expect(foroMock.buscarTemas).toHaveBeenCalledWith(null, '');
    const texto = fixture.nativeElement.textContent;
    expect(texto).toContain('¿Vale la pena la nueva expansión?');
    expect(texto).toContain('Usuario #3');
  });

  it('solo muestra "Nuevo tema" con sesión iniciada', () => {
    crear(null);
    expect(fixture.nativeElement.textContent).not.toContain('Nuevo tema');

    TestBed.resetTestingModule();
    crear(usuarioPrueba);
    expect(fixture.nativeElement.textContent).toContain('Nuevo tema');
  });

  it('busca con los filtros elegidos', () => {
    crear();
    component.filtros.setValue({ categoriaId: 8, texto: 'expansión' });

    component.buscar();

    expect(foroMock.buscarTemas).toHaveBeenLastCalledWith(8, 'expansión');
  });

  it('"Limpiar" borra los filtros y vuelve a buscar', () => {
    crear();
    component.filtros.setValue({ categoriaId: 8, texto: 'algo' });

    fixture.nativeElement.querySelector('button.secundario').click();

    expect(component.filtros.getRawValue()).toEqual({ categoriaId: null, texto: '' });
    expect(foroMock.buscarTemas).toHaveBeenLastCalledWith(null, '');
  });

  it('muestra un mensaje si no hay temas', () => {
    foroMock.buscarTemas.mockReturnValue(of([]));
    crear();

    expect(fixture.nativeElement.textContent).toContain('No hay temas para mostrar');
  });

  it('muestra un error si no puede cargar los temas', () => {
    foroMock.buscarTemas.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    crear();

    expect(component.error()).toBe('No se pudo conectar con el servidor');
  });

  it('muestra un error si no puede cargar las categorías', () => {
    foroMock.listarCategorias.mockReturnValue(throwError(() => new Error('falló')));
    crear();

    expect(component.error()).toBe('No se pudieron cargar las categorías');
  });
});
