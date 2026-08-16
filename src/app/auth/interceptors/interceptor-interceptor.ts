import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth'; // Ensure this matches your directory structure

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const router = inject(Router);
  const authService = inject(AuthService); // Inject the runtime user auth repository provider

  // Skip execution during server-side rendering (SSR)
  if (!isPlatformBrowser(platformId)) {
    return next(req);
  }

  const url = req.url.toLowerCase();
  const method = req.method.toUpperCase();

  // Standardize validation: target only actual API engine endpoint calls
  if (!url.includes('/api/') && !url.includes('/sms-api/')) {
    return next(req);
  }

  // 1. Determine target context (Admin panel operations vs Public/User actions)
  const isAdminRequest = isAdminUrl(url, method);

  // 2. Safely capture the token based on the request context
  let cleanToken: string | null = null;

  if (isAdminRequest) {
    // Admin operations remain on local disk validation maps
    const rawAdminToken = localStorage.getItem('adminToken');
    if (rawAdminToken) {
      cleanToken = rawAdminToken.replace(/['"]/g, '').trim();
    }
  } else {
    // Pull user tokens directly from the runtime state repository inside the AuthService
    cleanToken = authService.getAuthorizationToken();
  }

  let authReq = req;

  // 3. Clean and securely append authorization headers if token exists
  if (cleanToken && cleanToken.length > 0) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${cleanToken}`
      }
    });
  }

  // 4. Process pipeline request with comprehensive error catching hooks
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 || error.status === 403 || error.status === 0) {
        console.error(`🔴 Authentication Error [${error.status}] on Route: ${req.url}`);

        if (isAdminRequest) {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('admin');
          router.navigate(['/admin/login']);
        } else {
          // Sync programmatic logouts down into the central user auth signaling engine
          authService.logout();
        }
      }
      return throwError(() => error);
    })
  );
};

/** ====================== HELPER ROUTE EVALUATOR ====================== */

function isAdminUrl(url: string, method: string): boolean {
  // -------------------------------------------------------------------------
  // USER EXEMPTIONS MATRIX (Airtight security checks for customer functions)
  // -------------------------------------------------------------------------

  // EXEMPTION A: User standard shoot booking creation (POST /api/bookings)
  if (url.includes('/api/bookings') && !url.includes('/bookings/all') && !url.includes('/bookings/status') && method === 'POST') {
    return false;
  }

  // EXEMPTION B: User live package checkout processing (POST /api/live-bookings)
  if (url.includes('/api/live-bookings') && method === 'POST') {
    return false;
  }

  // -------------------------------------------------------------------------
  // SEPARATED ADMIN STRATIFICATION ACTIONS (Explicit routing alignment)
  // -------------------------------------------------------------------------

  // Administrative action for viewing ALL live packages inside the admin dashboard registry table
  // Checks if the incoming query explicitly originates from an admin context path map
  if (url.includes('/api/admin/live-packages') && method === 'GET') {
    return true;
  }

  // Administrative actions for creating or updating live packages (POST /api/live-packages)
  if (url.includes('/api/live-packages') && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return true;
  }

  // Administrative action for viewing all customer live package bookings (GET /api/live-bookings)
  // This completely separates the admin viewing list layout from user checkout logic.
  if (url.includes('/api/live-bookings') && method === 'GET' && !url.includes('/live-bookings/my')) {
    return true;
  }

  // Administrative action for approving/denying live bookings (e.g. /api/live-bookings/45/confirm)
  if (url.includes('/api/live-bookings/') && ['PUT', 'POST'].includes(method) && (url.includes('/confirm') || url.includes('/reject'))) {
    return true;
  }

  // General administrative data changes for structural stream channels
  if (url.includes('/api/lives') && ['POST', 'PUT', 'DELETE'].includes(method)) {
    return true;
  }

  // Explicit administrative endpoint triggers matching the backend router engine
  const adminEndpoints = [
    '/api/admin',
    '/api/auth/admin',
    '/api/cameras/add',
    '/api/cameras/update',
    '/api/cameras/delete',
    '/api/packages/add',
    '/api/packages/update',
    '/api/packages/delete',
    '/api/gallery/upload-photos',
    '/api/gallery/upload-videos',
    '/api/gallery/delete',
    '/api/gallery/bulk-delete',
    '/api/bookings/all',       // Admin looking at all standard shoot bookings
    '/api/bookings/status',    // Admin changing a standard shoot booking status
    '/api/dashboard',
    '/api/categories',
    '/api/lives/add',
    '/api/lives/delete',
    '/api/live-packages',
    '/api/live-bookings',
    '/api/lives'
  ];

  if (adminEndpoints.some(endpoint => url.includes(endpoint))) {
    // Explicit public user overrides
    const publicOverrides = [
      '/api/live-bookings/my' // Customer pulling up private booking histories
    ];

    if (publicOverrides.some(override => url.includes(override))) {
      return false;
    }

    // Public catalog reads: Standard GET requests to view items or packages do not require an admin token
    if (method === 'GET') {
      if (url.endsWith('/api/live-packages') || url.endsWith('/api/lives')) {
        return false;
      }

      // Dynamic path details evaluations (e.g., GET /api/live-packages/12 or GET /api/lives/4)
      const isDynamicPackageView = /\/api\/live-packages\/\d+/.test(url);
      const isDynamicLiveView = /\/api\/lives\/\d+/.test(url);
      if (isDynamicPackageView || isDynamicLiveView) {
        return false;
      }
    }

    return true;
  }

  // Default fallthrough handles customer carts, customer profiles, and standard store checkouts safely
  return false;
}