import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { Documentation } from './app/pages/documentation/documentation';
import { Landing } from './app/pages/landing/landing';
import { Notfound } from './app/pages/notfound/notfound';
import { AccessDeniedComponent } from './app/pages/accessdenied/accessdenied.component';
import { authGuard } from './app/core/guards/auth.guard';

import { noAuthGuard } from './app/core/guards/no-auth.guard';

export const appRoutes: Routes = [
    {
        path: '',
        redirectTo: 'auth/login',
        pathMatch: 'full'
    },
    {
        path: 'app',
        component: AppLayout,
        canActivate: [authGuard],
        children: [
            { path: 'home', component: Dashboard },
            { path: 'uikit', loadChildren: () => import('./app/pages/uikit/uikit.routes') },
            { path: 'documentation', component: Documentation },
            { path: 'pages', loadChildren: () => import('./app/pages/pages.routes') },
            { path: 'gerenciamento', loadChildren: () => import('./app/pages/gerenciamento/gerenciamento.routes') },
            { path: 'profile', loadComponent: () => import('./app/pages/profile/profile').then(c => c.ProfileComponent) },
            { path: '', redirectTo: 'home', pathMatch: 'full' }
        ]
    },
    { path: 'landing', component: Landing },
    { path: 'accessdenied', component: AccessDeniedComponent },
    { path: 'notfound', component: Notfound },
    { path: 'auth', canActivate: [noAuthGuard], loadChildren: () => import('./app/pages/auth/auth.routes') },
    { path: '**', redirectTo: '/notfound' }
];
