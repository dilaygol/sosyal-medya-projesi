import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { FeedComponent } from './pages/feed/feed.component';
import { ProfileComponent } from './pages/profile/profile.component';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // 1. Varsayılan Rota: Boşsa login'e yönlendir
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },

  // 2. Auth İşlemleri (Login & Register)
  {
    path: 'auth',
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  // --- KORUMALI ALANLAR (Giriş Yapmış Kullanıcılar) ---
  {
    path: 'feed',
    component: FeedComponent,
    canActivate: [authGuard]
  },

  {
    path: 'profile/:username', // Dinamik parametre (:username)
    component: ProfileComponent,
    canActivate: [authGuard]
  },

  // 3. Bilinmeyen sayfa girilirse login'e at (404 Yönetimi)
  { path: '**', redirectTo: 'auth/login' }
];