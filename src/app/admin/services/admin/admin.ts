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
  role: string;
}

export interface DashboardData {
  totalRevenue: number;
  monthlyRevenue: number;
  totalUsers: number;
  onlineUsers: number;
  activeShoots: number;
  rentals: any;
}

export interface ManagedUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  defaultAdharNo?: string;
  role: string;
  isOnline: boolean;
  isActive: boolean;
  accountStatus?: string;
  defaultAddress?: string;
  defaultCity?: string;
  createdAt: string;
}

export interface Order {
  id: number;
  userId: number;
  cameraId: number;
  status: string;
  totalPrice: number;
  createdAt: string;
  // Add more fields as needed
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
  private _orders = signal<Order[]>([]);

  // Public Readonly Signals
  public currentAdmin = this._currentAdmin.asReadonly();
  public isLoggedIn = computed(() => this._isLoggedIn());
  public dashboardStats = this._dashboardStats.asReadonly();
  public managedUsers = this._managedUsers.asReadonly();
  public orders = this._orders.asReadonly();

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
      if (this._isLoggedIn()) {
        this.getDashboard().subscribe();
      }
    });
  }

  private stopPolling(): void {
    this.pollingSub?.unsubscribe();
    this.pollingSub = undefined;
  }

  // ====================== AUTH ======================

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
    this.http.post(`${this.authUrl}/logout`, {}).pipe(catchError(() => of(null))).subscribe();
    this.clearAuth();
    this.router.navigate(['/admin/login']);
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
    this._orders.set([]);
  }

  private updateLocalAdmin(admin: AdminUser): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('adminUser', JSON.stringify(admin));
    }
    this._currentAdmin.set(admin);
  }

  // ====================== DASHBOARD ======================

  getDashboard(): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/dashboard`).pipe(
      tap(res => {
        if (res.success) {
          this._dashboardStats.set(res.stats || res.data);
        }
      })
    );
  }

  getAdminAnalytics(): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/analytics`);
  }

  // ====================== USER MANAGEMENT ======================

  fetchUsers(): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/users`).pipe(
      tap(res => {
        if (res.success) {
          const mappedUsers = (res.users || []).map((u: any) => ({
            ...u,
            createdAt: u.created_at // Dynamic structural fix
          }));

          const sorted = mappedUsers.sort((a: ManagedUser, b: ManagedUser) =>
            b.isOnline === a.isOnline ? 0 : b.isOnline ? 1 : -1
          );
          this._managedUsers.set(sorted);
        }
      })
    );
  }

  /** Create New User */
  createUser(payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: string;
    isActive?: boolean;
  }): Observable<any> {
    return this.http.post<any>(`${this.adminUrl}/users`, payload).pipe(
      tap(res => {
        if (res.success) {
          this.fetchUsers().subscribe(); // Refresh user list
        }
      })
    );
  }

  /** Update User */
  updateUser(userId: number, userData: Partial<ManagedUser>): Observable<any> {
    return this.http.put<any>(`${this.adminUrl}/users/${userId}`, userData).pipe(
      tap(() => this.fetchUsers().subscribe())
    );
  }

  /** Delete User */
  deleteUser(userId: number): Observable<any> {
    return this.http.delete<any>(`${this.adminUrl}/users/${userId}`).pipe(
      tap(() => this.fetchUsers().subscribe())
    );
  }

  getUserDetails(userId: number): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/users/${userId}/full-details`);
  }

  // ====================== ORDERS ======================

  updateOrderStatus(orderId: number, status: string): Observable<any> {
    return this.http.put<any>(`${this.adminUrl}/order-status/${orderId}`, { status }).pipe(
      tap(() => this.getDashboard().subscribe())
    );
  }

  // ====================== FUTURE / ADDITIONAL FUNCTIONS ======================

  // Example placeholders for future features
  sendBroadcast(message: string): Observable<any> {
    return this.http.post(`${this.adminUrl}/broadcast`, { message });
  }

  getAllCallRequests(): Observable<any> {
    return this.http.get(`${this.adminUrl}/call-requests`);
  }

  updateCallStatus(requestId: number, status: string): Observable<any> {
    return this.http.put(`${this.adminUrl}/call-requests/${requestId}/status`, { status });
  }

  // You can add more methods here as your backend grows
}