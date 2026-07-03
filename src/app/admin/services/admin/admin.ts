import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap, catchError, of, interval, Subscription } from 'rxjs';
import { Injectable, inject, PLATFORM_ID, signal, computed, OnDestroy } from '@angular/core';
import { environment } from '../../../../environments/environment';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: 'admin';
}

export interface DashboardData {
  totalRevenue: number;
  monthlyRevenue: number;
  pendingPaymentRevenue: number;
  totalUsers: number;
  totalGear: number;
  totalOrders: number;
  rentals: any;
  bookings: any;
}

export interface ManagedUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: string;
  isOnline: boolean;
  isActive: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService implements OnDestroy {

  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  private authUrl = `${environment.apiUrl}/auth/admin`;
  private adminUrl = `${environment.apiUrl}/admin`;

  private pollingSub?: Subscription;

  // Reactive Signals
  private _currentAdmin = signal<AdminUser | null>(null);
  private _isLoggedIn = signal<boolean>(false);
  private _dashboardStats = signal<DashboardData | null>(null);
  private _managedUsers = signal<ManagedUser[]>([]);

  // Public Readonly Signals
  public currentAdmin = this._currentAdmin.asReadonly();
  public isLoggedIn = computed(() => this._isLoggedIn());
  public dashboardStats = this._dashboardStats.asReadonly();
  public managedUsers = this._managedUsers.asReadonly();

  // Fixed: Added onlineUserCount
  public onlineUserCount = computed(() =>
    this._managedUsers().filter(u => u.isOnline).length
  );

  constructor() {
    this.checkInitialAuth();
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  private checkInitialAuth(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const token = localStorage.getItem('adminToken');
    const savedAdmin = localStorage.getItem('adminUser');

    if (token && savedAdmin) {
      try {
        this._currentAdmin.set(JSON.parse(savedAdmin));
        this._isLoggedIn.set(true);
        this.startPolling();
        this.syncAdminProfile().subscribe();
      } catch (e) {
        this.clearAuth();
      }
    }
  }

  private startPolling(): void {
    if (this.pollingSub) return;
    this.pollingSub = interval(30000).subscribe(() => {
      if (this._isLoggedIn()) this.getDashboard().subscribe();
    });
  }

  private stopPolling(): void {
    this.pollingSub?.unsubscribe();
    this.pollingSub = undefined;
  }

  // ==================== AUTH METHODS ====================

  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${this.authUrl}/login`, credentials).pipe(
      tap(res => {
        if (res.success && res.token) {
          if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('adminToken', res.token);
            localStorage.setItem('adminUser', JSON.stringify(res.admin));
          }
          this._currentAdmin.set(res.admin);
          this._isLoggedIn.set(true);
          this.startPolling();
        }
      })
    );
  }

  syncAdminProfile(): Observable<any> {
    return this.http.get<any>(`${this.authUrl}/profile`).pipe(
      tap(res => {
        if (res.success && res.admin) this.updateLocalAdmin(res.admin);
      }),
      catchError(() => of({ success: false }))
    );
  }

  logout(): void {
    this.stopPolling();

    this.http.post(`${this.authUrl}/logout`, {}).pipe(
      catchError(() => of(null))
    ).subscribe();

    this.clearAuth();
    this.router.navigate(['/']);
  }

  private clearAuth(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
    }
    this._currentAdmin.set(null);
    this._isLoggedIn.set(false);
    this._dashboardStats.set(null);
    this._managedUsers.set([]);
  }

  // ==================== DASHBOARD ====================

  getDashboard(): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/dashboard`).pipe(
      tap(res => {
        if (res.success) this._dashboardStats.set(res.stats || res.data);
      }),
      catchError(() => of({ success: false }))
    );
  }

  // ==================== USER MANAGEMENT ====================

  fetchUsers(): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/users`).pipe(
      tap(res => {
        if (res.success) {
          const sorted = (res.users || []).sort((a: ManagedUser, b: ManagedUser) =>
            b.isOnline === a.isOnline ? 0 : b.isOnline ? 1 : -1
          );
          this._managedUsers.set(sorted);
        }
      }),
      catchError(() => of({ success: false }))
    );
  }

  updateUser(userId: number, userData: Partial<ManagedUser>): Observable<any> {
    return this.http.put<any>(`${this.adminUrl}/users/${userId}`, userData).pipe(
      tap(res => {
        if (res.success) {
          this._managedUsers.update(users =>
            users.map(u => u.id === userId ? { ...u, ...userData } : u)
          );
        }
      })
    );
  }

  deleteUser(userId: number): Observable<any> {
    return this.http.delete<any>(`${this.adminUrl}/users/${userId}`).pipe(
      tap(res => {
        if (res.success) {
          this._managedUsers.update(users => users.filter(u => u.id !== userId));
        }
      })
    );
  }

  // ==================== ORDER ====================

  updateOrderStatus(orderId: number, status: string): Observable<any> {
    return this.http.put<any>(`${this.adminUrl}/order-status/${orderId}`, { status }).pipe(
      tap(() => this.getDashboard().subscribe())
    );
  }

  private updateLocalAdmin(admin: AdminUser): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('adminUser', JSON.stringify(admin));
    }
    this._currentAdmin.set(admin);
    this._isLoggedIn.set(true);
  }
}