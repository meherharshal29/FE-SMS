import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const router = inject(Router);

  // 1. SSR Safety Check using Angular's idiomatic platform detection
  if (!isPlatformBrowser(platformId)) {
    return next(req);
  }

  const userToken = localStorage.getItem('token');
  const adminToken = localStorage.getItem('adminToken');

  // 2. Token Selection
  // Checks if the request URL contains '/admin' or your specific admin API segments
  const isAdminRequest = req.url.includes('/admin');
  const tokenToUse = isAdminRequest ? adminToken : userToken;

  // 3. Clone Request and Append Token
  let authReq = req;
  if (tokenToUse) {
    // Strip hidden structural quotes if wrapped by localStorage stringification quirks
    const cleanToken = tokenToUse.replace(/['"]+/g, '').trim();

    if (cleanToken) {
      authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${cleanToken}`
        }
      });
    }
  }

  // 4. Handle Outgoing Request & Global 401 Interception
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        // If an admin request fails authorization, clear admin records
        if (isAdminRequest) {
          localStorage.removeItem('adminToken');
          router.navigate(['/admin/login']);
        } else {
          // If a standard user session expires, clear user records
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          router.navigate(['/auth/login']);
        }
      }
      return throwError(() => error);
    })
  );
};