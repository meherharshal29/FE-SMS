import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { map, of, catchError, take } from 'rxjs';
import { AuthService } from '../auth/services/auth';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // 1. Check synchronous reactive signal/state state first
  if (authService.isLoggedIn()) {
    return true;
  }

  // 2. Locate local storage token footprint. 
  // Change 'token' to whatever key your AuthService uses (e.g., 'id_token', 'sms_auth')
  const localToken = localStorage.getItem('token');

  if (!localToken) {
    // No token exists locally. Do NOT call the server. Cleanly route to login.
    return router.createUrlTree(['/auth/login'], {
      queryParams: { returnUrl: state.url }
    });
  }

  // 3. Token exists but memory state is uninitialized: Sync with server verification bounds
  return authService.syncProfile().pipe(
    take(1),
    map(res => {
      if (res && res.success) {
        return true;
      }

      // Handshake failed or token expired: Redirect to login
      return router.createUrlTree(['/auth/login'], {
        queryParams: { returnUrl: state.url }
      });
    }),
    catchError(() => {
      // Handle API network drops or structural mapping errors silently
      return of(router.createUrlTree(['/auth/login']));
    })
  );
};