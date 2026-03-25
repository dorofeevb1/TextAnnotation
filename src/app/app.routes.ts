import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/article-list/article-list.component').then((m) => m.ArticleListComponent),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./components/article-form/article-form.component').then((m) => m.ArticleFormComponent),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./components/article-view/article-view.component').then((m) => m.ArticleViewComponent),
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./components/article-form/article-form.component').then((m) => m.ArticleFormComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
