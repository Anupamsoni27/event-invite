import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Public routes
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent),
    canActivate: [guestGuard]
  },
  
  // Protected routes
  {
    path: 'dashboard',
    loadComponent: () => import('./layouts/dashboard-layout/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/dashboard-home/dashboard-home.component').then(m => m.DashboardHomeComponent)
      },
      {
        path: 'events',
        loadComponent: () => import('./pages/events-list/events-list.component').then(m => m.EventsListComponent)
      },
      {
        path: 'events/new',
        loadComponent: () => import('./pages/event-editor/event-editor.component').then(m => m.EventEditorComponent)
      },
      {
        path: 'events/:id',
        loadComponent: () => import('./pages/event-editor/event-editor.component').then(m => m.EventEditorComponent)
      },
      {
        path: 'templates',
        loadComponent: () => import('./pages/template-gallery/template-gallery.component').then(m => m.TemplateGalleryComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/settings/settings.component').then(m => m.SettingsComponent)
      }
    ]
  },
  
  // Redirects
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard' }
];
