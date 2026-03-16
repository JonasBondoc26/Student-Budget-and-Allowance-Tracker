import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    {
        path: 'login',
        loadComponent: () => import('./components/login/login').then(m => m.LoginComponent),
        canActivate: [guestGuard]
    },
    {
        path: 'register',
        loadComponent: () => import('./components/register/register').then(m => m.RegisterComponent),
        canActivate: [guestGuard]
    },
    {
        path: 'dashboard',
        loadComponent: () => import('./components/dashboard/dashboard').then(m => m.DashboardComponent),
        canActivate: [authGuard]
    },
    {
        path: 'expenses/add',
        loadComponent: () => import('./components/add-expense/add-expense').then(m => m.AddExpenseComponent),
        canActivate: [authGuard]
    },
    {
        path: 'analytics',
        loadComponent: () => import('./components/analytics/analytics').then(m => m.AnalyticsComponent),
        canActivate: [authGuard]
    },
    {
        path: 'allowance',
        loadComponent: () => import('./components/manage-allowance/manage-allowance').then(m => m.ManageAllowanceComponent),
        canActivate: [authGuard]
    },
    { path: '**', redirectTo: 'dashboard' }
];
