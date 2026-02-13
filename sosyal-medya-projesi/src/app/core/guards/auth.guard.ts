import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // 1. Kullanıcı içeride mi (Login olmuş mu)?
  if (authService.isLoggedIn()) {
    return true; // Kapıyı aç, geçsin.
  } else {
    // 2. Hayırsa, Login sayfasına geri postala.
    router.navigate(['/auth/login']);
    return false; // Kapıyı kilitle.
  }
};