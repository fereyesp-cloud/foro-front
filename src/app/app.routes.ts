import { Routes } from '@angular/router';

import { Login } from './components/login/login';
import { Registro } from './components/registro/registro';
import { Temas } from './components/temas/temas';
import { TemaDetalle } from './components/tema-detalle/tema-detalle';
import { TemaForm } from './components/tema-form/tema-form';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'temas', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'temas', component: Temas },
  { path: 'temas/nuevo', component: TemaForm, canActivate: [authGuard] },
  { path: 'temas/:id', component: TemaDetalle },
  { path: '**', redirectTo: 'temas' }
];
