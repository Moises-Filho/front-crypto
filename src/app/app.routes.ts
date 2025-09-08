import { Routes } from '@angular/router';
import { DashboardPage } from './pages/dashboard/dashboard.page';
import { HealthPage } from './pages/health/health.page';

export const routes: Routes = [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'dashboard', component: DashboardPage },
    { path: 'health', component: HealthPage },
    { path: '**', redirectTo: 'dashboard' }
];