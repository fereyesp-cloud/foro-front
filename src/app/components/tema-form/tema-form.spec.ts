import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { TemaForm } from './tema-form';
import { AuthService } from '../../services/auth.service';
import { ForoService } from '../../services/foro.service';
import { categoriasPrueba, crearAuthMock, crearForoMock, temaPrueba, usuarioPrueba } from '../../../testing/mocks';

describe('TemaForm', () => {
  let fixture: ComponentFixture<TemaForm>;
  let component: TemaForm;
  let foroMock: ReturnType<typeof crearForoMock>;
  let navigate: ReturnType<typeof vi.spyOn>;

  function crear(usuario: typeof usuarioPrueba | null = usuarioPrueba) {
    TestBed.configureTestingModule({
      imports: [TemaForm],
      providers: [
        provideRouter([]),
        { provide: ForoService, useValue: foroMock },
        { provide: AuthService, useValue: crearAuthMock(usuario) }
      ]
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(TemaForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(() => {
    foroMock = crearForoMock();
    foroMock.listarCategorias.mockReturnValue(of(categoriasPrueba));
  });

  it('carga las categorías en el selector', () => {
    crear();

    expect(component.categorias()).toEqual(categoriasPrueba);
    expect(fixture.nativeElement.querySelectorAll('option').length).toBe(3); // "Selecciona" + 2
  });

  it('muestra un error si no puede cargar las categorías', () => {
    foroMock.listarCategorias.mockReturnValue(throwError(() => new Error('falló')));
    crear();

    expect(component.error()).toBe('No se pudieron cargar las categorías');
  });

  it('no publica si el formulario es inválido', () => {
    crear();

    component.publicar();
    fixture.detectChanges();

    expect(foroMock.crearTema).not.toHaveBeenCalled();
    const texto = fixture.nativeElement.textContent;
    expect(texto).toContain('Elige una categoría');
    expect(texto).toContain('El título es obligatorio');
    expect(texto).toContain('El contenido es obligatorio');
  });

  it('publica el tema con el usuario de la sesión como autor y abre el detalle', () => {
    foroMock.crearTema.mockReturnValue(of(temaPrueba));
    crear();
    component.form.setValue({ titulo: 'Hola', contenido: 'Texto', categoriaId: 8 });

    component.publicar();

    expect(foroMock.crearTema).toHaveBeenCalledWith({ titulo: 'Hola', contenido: 'Texto', categoriaId: 8, autorId: 3 });
    expect(navigate).toHaveBeenCalledWith(['/temas', 1]);
  });

  it('no publica sin sesión', () => {
    crear(null);
    component.form.setValue({ titulo: 'Hola', contenido: 'Texto', categoriaId: 8 });

    component.publicar();

    expect(foroMock.crearTema).not.toHaveBeenCalled();
  });

  it('muestra un error si falla la publicación', () => {
    foroMock.crearTema.mockReturnValue(throwError(() => new Error('falló')));
    crear();
    component.form.setValue({ titulo: 'Hola', contenido: 'Texto', categoriaId: 8 });

    component.publicar();

    expect(component.error()).toBe('No se pudo publicar el tema');
    expect(navigate).not.toHaveBeenCalled();
  });
});
