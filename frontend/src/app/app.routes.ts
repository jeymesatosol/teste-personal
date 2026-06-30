import { Routes } from '@angular/router';
import { adminRoutes } from './features/admin/layout/admin.routes';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./core/auth/login-page').then((m) => m.LoginPage),
  },
  ...adminRoutes,
  {
    path: '',
    redirectTo: 'admin',
    pathMatch: 'full',
  },
  { path: '**', redirectTo: '' },
];
