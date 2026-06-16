import { Routes } from '@angular/router';
import { AdminShellPage } from './pages/admin-shell-page/admin-shell-page';

export const adminRoutes: Routes = [
  {
    path: 'admin',
    component: AdminShellPage,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('../analyzer/analyzer-page').then((m) => m.AnalyzerPage),
      },
    ],
  },
];
