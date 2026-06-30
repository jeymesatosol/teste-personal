import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/admin/tracks/tracks-page').then((m) => m.TracksPage),
  },
  {
    path: 'analisar',
    loadComponent: () =>
      import('./features/admin/analyzer/analyzer-page').then((m) => m.AnalyzerPage),
  },
  { path: '**', redirectTo: '' },
];
