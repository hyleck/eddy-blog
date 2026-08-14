import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  {
    path: 'proyectos',
    loadComponent: () => import('./pages/projects/projects').then((m) => m.Projects),
  },
  {
    path: 'proyecto/:slug',
    loadComponent: () =>
      import('./pages/project-detail/project-detail').then((m) => m.ProjectDetail),
  },
  { path: 'blog', loadComponent: () => import('./pages/blog/blog').then((m) => m.Blog) },
  {
    path: 'blog/:slug',
    loadComponent: () => import('./pages/post-detail/post-detail').then((m) => m.PostDetail),
  },
  {
    path: 'biografia',
    loadComponent: () => import('./pages/biography/biography').then((m) => m.Biography),
  },
  {
    path: 'contacto',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact),
  },
  { path: '**', redirectTo: '' },
];
