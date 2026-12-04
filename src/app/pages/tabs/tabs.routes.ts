import type { Routes } from '@angular/router';

import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'library',
        loadComponent: () => import('../library/library.page').then((m) => m.LibraryPage),
      },
      {
        path: 'search',
        loadComponent: () => import('../search/search.page').then((m) => m.SearchPage),
      },
      {
        path: 'stats',
        loadComponent: () => import('../stats/stats.page').then((m) => m.StatsPage),
      },
      {
        path: 'settings',
        loadComponent: () => import('../settings/settings.page').then((m) => m.SettingsPage),
      },
      {
        path: '',
        redirectTo: '/tabs/library',
        pathMatch: 'full',
      },
    ],
  },
];
