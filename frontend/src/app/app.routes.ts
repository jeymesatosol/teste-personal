import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/admin/analyzer/analyzer-page').then((m) => m.AnalyzerPage),
  },
];
