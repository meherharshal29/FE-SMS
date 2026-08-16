import { isPlatformBrowser } from "@angular/common";
import { inject, PLATFORM_ID } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";

export const adminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return false;
  }

  const token = localStorage.getItem('adminToken');

  if (token) {
    // If user is already logged in and tries to go to /admin/login, redirect to dashboard
    if (state.url.includes('/login')) {
      router.navigate(['/admin/dashboard']);
      return false;
    }
    return true;
  }

  // Not logged in → force login
  router.navigate(['/admin/login']);
  return false;
};