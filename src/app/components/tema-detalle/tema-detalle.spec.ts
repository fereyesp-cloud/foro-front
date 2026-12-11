import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { TemaDetalle } from './tema-detalle';
import { AuthService } from '../../services/auth.service';
import { ForoService } from '../../services/foro.service';
import { crearAuthMock, crearForoMock, detallePrueba, usuarioPrueba } from '../../../testing/mocks';

describe('TemaDetalle', () => {
  let foroMock: ReturnType<typeof crearForoMock>;
  let authMock: ReturnType<typeof crearAuthMock>;

  async function abrir(usuario: typeof usuarioPrueba | null = usuarioPrueba, puedeEliminar = false) {
    authMock = crearAuthMock(usuario);
    authMock.puedeEliminar.mockReturnValue(puedeEliminar);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'temas/:id', component: TemaDetalle }]),
        { provide: ForoService, useValue: foroMock },
        { provide: AuthService, useValue: authMock }
      ]
    });
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/temas/1', TemaDetalle);
    harness.detectChanges();
    return { harness, component };
  }

  beforeEach(() => {
    foroMock = crearForoMock();
    foroMock.obtenerTema.mockReturnValue(of(detallePrueba));
  });

  afterEach(() => vi.restoreAllMocks());

  it('carga el tema y sus comentarios según el id de la URL', async () => {
    const { harness, component } = await abrir();

    expect(foroMock.obtenerTema).toHaveBeenCalledWith(1);
    expect(component.detalle()).toEqual(detallePrueba);
    const texto = harness.routeNativeElement?.textContent;
    expect(texto).toContain('¿Vale la pena la nueva expansión?');
    expect(texto).toContain('Comentarios (1)');
    expect(texto).toContain('Yo creo que sí.');
  });

  it('muestra un error si el tema no existe', async () => {
    foroMock.obtenerTema.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 404, error: { mensaje: 'Tema no encontrado' } }))
    );
    const { component } = await abrir();

    expect(component.error()).toBe('Tema no encontrado');
    expect(component.detalle()).toBeNull();
  });

  it('sin sesión invita a iniciar sesión en vez de mostrar el formulario', async () => {
    const { harness } = await abrir(null);

    expect(harness.routeNativeElement?.textContent).toContain('para comentar');
    expect(harness.routeNativeElement?.querySelector('textarea')).toBeNull();
  });

  it('oculta "Eliminar tema" si el usuario no tiene permiso', async () => {
    const { harness } = await abrir(usuarioPrueba, false);

    expect(authMock.puedeEliminar).toHaveBeenCalledWith(3);
    expect(harness.routeNativeElement?.querySelector('button.peligro')).toBeNull();
  });

  it('muestra "Eliminar tema" si el usuario tiene permiso', async () => {
    const { harness } = await abrir(usuarioPrueba, true);

    expect(harness.routeNativeElement?.querySelector('button.peligro')).not.toBeNull();
  });

  it('comenta con el id del usuario y recarga el tema', async () => {
    foroMock.comentar.mockReturnValue(of({}));
    const { component } = await abrir();
    component.comentarioForm.setValue({ contenido: 'Muy buen tema' });

    component.comentar();

    expect(foroMock.comentar).toHaveBeenCalledWith(1, { contenido: 'Muy buen tema', autorId: 3 });
    expect(foroMock.obtenerTema).toHaveBeenCalledTimes(2);
    expect(component.comentarioForm.getRawValue().contenido).toBe('');
  });

  it('no comenta si el comentario está vacío', async () => {
    const { harness, component } = await abrir();

    component.comentar();
    harness.detectChanges();

    expect(foroMock.comentar).not.toHaveBeenCalled();
    expect(harness.routeNativeElement?.textContent).toContain('El comentario es obligatorio');
  });

  it('no comenta sin sesión', async () => {
    const { component } = await abrir(null);
    component.comentarioForm.setValue({ contenido: 'Hola' });

    component.comentar();

    expect(foroMock.comentar).not.toHaveBeenCalled();
  });

  it('muestra un error si falla el comentario', async () => {
    foroMock.comentar.mockReturnValue(throwError(() => new Error('falló')));
    const { component } = await abrir();
    component.comentarioForm.setValue({ contenido: 'Hola' });

    component.comentar();

    expect(component.error()).toBe('No se pudo publicar el comentario');
  });

  it('elimina el tema si el usuario confirma y vuelve a la lista', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    foroMock.eliminarTema.mockReturnValue(of({ mensaje: 'Tema eliminado' }));
    const { component } = await abrir();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    component.eliminar();

    expect(foroMock.eliminarTema).toHaveBeenCalledWith(1, 3);
    expect(navigate).toHaveBeenCalledWith(['/temas']);
  });

  it('no elimina si el usuario cancela', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const { component } = await abrir();

    component.eliminar();

    expect(foroMock.eliminarTema).not.toHaveBeenCalled();
  });

  it('muestra el mensaje del backend si no tiene permiso (403)', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    foroMock.eliminarTema.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 403, error: { mensaje: 'No tienes permiso para eliminar este tema' } }))
    );
    const { component } = await abrir();

    component.eliminar();

    expect(component.error()).toBe('No tienes permiso para eliminar este tema');
  });
});
