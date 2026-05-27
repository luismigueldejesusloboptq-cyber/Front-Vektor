import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/landing/landing')
        .then(m => m.Landing)
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login')
        .then(m => m.LoginComponent)
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register')
        .then(m => m.RegisterComponent)
  },

  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard')
        .then(m => m.DashboardComponent), // 🔥 Corrigido aqui para refletir o novo nome da classe!
    canActivate: [authGuard]
  },

  {
    path: 'financeiro',
    loadComponent: () =>
      import('./pages/financeiro/financeiro')
        .then(m => m.Financeiro),
    canActivate: [authGuard]
  },

  {
    path: 'movimentacoes',
    loadComponent: () =>
      import('./pages/movimentacoes/movimentacoes')
        .then(m => m.Movimentacoes),
    canActivate: [authGuard]
  },

  {
    path: 'metas',
    loadComponent: () =>
      import('./pages/metas/metas')
        .then(m => m.Metas),
    canActivate: [authGuard]
  },

  {
    path: 'perfil',
    loadComponent: () =>
      import('./pages/perfil/perfil')
        .then(m => m.Perfil),
    canActivate: [authGuard]
  },

  {
    path: '**',
    redirectTo: ''
  }
];