import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { notAuthGuard } from './core/guards/not-auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./shared/layouts/main-layout/main-layout.component').then(
        (c) => c.MainLayoutComponent
      ),
    children: [
      { path: '', redirectTo: 'events', pathMatch: 'full' },
      /* Spesifik rotalar önce — 'events' prefix eşleşmesi create'i yutmasın */
      {
        path: 'events/create',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/events/event-form/event-form.component').then(
            (c) => c.EventFormComponent
          ),
      },
      {
        path: 'events/my-events',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/events/my-events/my-events.component').then(
            (c) => c.MyEventsComponent
          ),
      },
      {
        path: 'events/joined',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/events/my-joined-events/my-joined-events.component').then(
            (c) => c.MyJoinedEventsComponent
          ),
      },
      {
        path: 'events/detail/:id',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/events/event-detail/event-detail.component').then(
            (c) => c.EventDetailComponent
          ),
      },
      {
        path: 'events/edit/:id',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/events/event-form/event-form.component').then(
            (c) => c.EventFormComponent
          ),
      },
      {
        path: 'events',
        pathMatch: 'full',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/events/event-list/event-list.component').then(
            (c) => c.EventListComponent
          ),
      },
    ],
  },
  {
    path: 'login',
    canActivate: [notAuthGuard],
    loadComponent: () =>
      import('./features/auth/login/login.component').then(
        (c) => c.LoginComponent
      ),
  },
  {
    path: 'register',
    canActivate: [notAuthGuard],
    loadComponent: () =>
      import('./features/auth/register/register.component').then(
        (c) => c.RegisterComponent
      ),
  },
  { path: '**', redirectTo: 'events' },
];
