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
        data: {
          title: 'Dashboard',
        },
      },
      {
        path: 'clients',
        loadComponent: () => import('./pages/clients/clients').then((m) => m.ClientsPage),
        data: {
          title: 'Clientes',
        },
      },
      {
        path: 'playlists',
        loadComponent: () => import('./pages/playlists/playlists').then((m) => m.PlaylistsPage),
        data: {
          title: 'Playlists',
        },
      },
      {
        path: 'podcast',
        loadComponent: () => import('./pages/podcast/podcast').then((m) => m.PodcastPage),
        data: {
          title: 'Podcast',
        },
      },
      {
        path: 'library',
        loadComponent: () => import('./pages/library/library').then((m) => m.LibraryPage),
        data: {
          title: 'Biblioteca de Músicas',
        },
      },
      {
        path: 'upload',
        loadComponent: () => import('./pages/upload/upload').then((m) => m.UploadPage),
        data: {
          title: 'Upload de Músicas',
        },
      },
      {
        path: 'plans',
        loadComponent: () => import('./pages/plans/plans').then((m) => m.PlansPage),
        data: {
          title: 'Planos',
        },
      },
    ],
  },
];
