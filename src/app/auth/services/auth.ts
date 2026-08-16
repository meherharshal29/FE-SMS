import {
    Injectable,
    inject,
    PLATFORM_ID,
    signal,
    computed
} from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
    id: number;
    name: string;
    email: string;
    phone?: string;
    role?: 'user' | 'admin';
    defaultAddress?: string;
    defaultCity?: string;
    defaultAdharNo?: string;
    createdAt?: string;
}

interface AuthResponse {
    success: boolean;
    token?: string;
    user?: User;
    message?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private platformId = inject(PLATFORM_ID);

    private readonly authUrl = `${environment.apiUrl}/auth/user`;

    // Secure operational tokens managed directly through runtime memory maps
    private activeToken: string | null = null;

    // ─── Reactive State Signals ──────────────────────────────────────────────────
    private _currentUser = signal<User | null>(null);
    private _isLoggedIn = signal<boolean>(false);

    public currentUser = computed(() => this._currentUser());
    public isLoggedIn = computed(() => this._isLoggedIn());

    constructor() {
        this.initializeAuth();
    }

    public getAuthorizationToken(): string | null {
        // Fallback context validation lookup loop to restore active memory properties on hard refresh
        if (!this.activeToken && isPlatformBrowser(this.platformId)) {
            this.activeToken = sessionStorage.getItem('token_runtime_context');
        }
        return this.activeToken;
    }

    private initializeAuth(): void {
        if (!isPlatformBrowser(this.platformId)) return;

        const userData = sessionStorage.getItem('user_runtime_context');
        const tokenData = sessionStorage.getItem('token_runtime_context');

        if (userData && tokenData) {
            try {
                const user = JSON.parse(userData) as User;
                this.activeToken = tokenData;
                this._currentUser.set(user);
                this._isLoggedIn.set(true);

                // Validation sync validation refresh query verification check
                this.syncProfile().subscribe();
            } catch {
                this.clearAuthenticationContext();
            }
        } else {
            // Clean up fragments if any keys are asymmetrical or missing
            this.clearAuthenticationContext();
        }
    }

    getCheckoutSuggestions(): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/orders/suggestions`).pipe(
            catchError(() => {
                return this.http.get<any>(`${this.authUrl}/profile`);
            })
        );
    }

    syncProfile(): Observable<any> {
        return this.http.get<any>(`${this.authUrl}/profile`).pipe(
            tap((res) => {
                if (res?.success && res?.user) {
                    this.updateLocalState(res.user);
                }
            }),
            catchError((err: HttpErrorResponse) => {
                if (err.status === 401 || err.status === 403) {
                    this.logout();
                }
                return of(null);
            })
        );
    }

    register(userData: Partial<User> & { password: string }): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.authUrl}/register`, userData);
    }

    login(credentials: { email: string; password: string }): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.authUrl}/login`, credentials).pipe(
            tap((res) => {
                if (res?.success && res?.token && res?.user) {
                    this.handleAuthSuccess(res.token, res.user);
                }
            })
        );
    }

    sendOtp(email: string): Observable<any> {
        return this.http.post(`${this.authUrl}/send-otp`, { email });
    }

    verifyOtp(email: string, otp: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.authUrl}/verify-otp`, { email, otp }).pipe(
            tap((res) => {
                if (res?.success && res?.token && res?.user) {
                    this.handleAuthSuccess(res.token, res.user);
                }
            })
        );
    }

    logout(): void {
        this.clearAuthenticationContext();
        this._currentUser.set(null);
        this._isLoggedIn.set(false);
        this.router.navigate(['/auth/login']);
    }

    private handleAuthSuccess(token: string, user: User): void {
        this.activeToken = token;
        if (isPlatformBrowser(this.platformId)) {
            sessionStorage.setItem('user_runtime_context', JSON.stringify(user));
            sessionStorage.setItem('token_runtime_context', token); // Mirror runtime context
        }
        this._currentUser.set(user);
        this._isLoggedIn.set(true);
    }

    private updateLocalState(user: User): void {
        if (isPlatformBrowser(this.platformId)) {
            sessionStorage.setItem('user_runtime_context', JSON.stringify(user));
        }
        this._currentUser.set(user);
        this._isLoggedIn.set(true);
    }

    private clearAuthenticationContext(): void {
        this.activeToken = null;
        if (isPlatformBrowser(this.platformId)) {
            sessionStorage.removeItem('user_runtime_context');
            sessionStorage.removeItem('token_runtime_context');

            // Explicitly purge legacy tracking storage parameters across local drives completely
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
    }
}