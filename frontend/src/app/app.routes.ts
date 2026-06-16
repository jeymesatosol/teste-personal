import { Routes } from '@angular/router';
import { adminRoutes } from './features/admin/layout/admin.routes';

export const routes: Routes = [
  ...adminRoutes,
  {
    path: '',
    redirectTo: 'admin',
    pathMatch: 'full',
  },
];
