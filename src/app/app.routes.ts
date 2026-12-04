import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'tabs',
    loadChildren: () => import('./pages/tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'book/:id',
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
