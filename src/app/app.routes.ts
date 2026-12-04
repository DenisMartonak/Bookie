import type { Routes } from '@angular/router';

import { authGuard, loginGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [loginGuard],
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'tabs',
    canActivate: [authGuard],
    loadChildren: () => import('./pages/tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'book/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/book-detail/book-detail.page').then((m) => m.BookDetailPage),
  },
  {
    path: '',
    redirectTo: '/tabs/library',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '/tabs/library',
  },
];
