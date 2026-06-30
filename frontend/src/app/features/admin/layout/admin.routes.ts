import { Routes } from '@angular/router';
//import { authGuard } from '../../../core/auth/auth.guard'; DESABILITA A AUTENTENTICAÇÃO TEMPORARIALMENTE VOLTAR DEPOIS
import { AdminShellPage } from './pages/admin-shell-page/admin-shell-page';

export const adminRoutes: Routes = [
  {
    path: 'admin',
    component: AdminShellPage,
    //canActivate: [authGuard],VOLTAR DEPOIS
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardPage),
      },
      {
        path: 'clients',
        loadComponent: () => import('./pages/clients/clients').then((m) => m.ClientsPage),
      },
      {
        path: 'playlists',
        loadComponent: () => import('./pages/playlists/playlists').then((m) => m.PlaylistsPage),
      },
      {
        path: 'podcast',
        loadComponent: () => import('./pages/podcast/podcast').then((m) => m.PodcastPage),
      },
      {
        path: 'library',
        loadComponent: () => import('./pages/library/library').then((m) => m.LibraryPage),
      },
      {
        path: 'upload',
        loadComponent: () => import('./pages/upload/upload').then((m) => m.UploadPage),
      },
      {
        path: 'plans',
        loadComponent: () => import('./pages/plans/plans').then((m) => m.PlansPage),
      },
    ],
  },
];
