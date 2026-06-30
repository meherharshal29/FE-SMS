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

    // ─── Reactive State ──────────────────────────────────────────────────────────
    private _currentUser = signal<User | null>(null);
    private _isLoggedIn = signal<boolean>(false);

    // Public read-only signals
    public currentUser = computed(() => this._currentUser());
    public isLoggedIn = computed(() => this._isLoggedIn());

    constructor() {
        this.initializeAuth();
    }

    // ─── Initialize from localStorage ────────────────────────────────────────────
    private initializeAuth(): void {
        if (!isPlatformBrowser(this.platformId)) return;

        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (token && userData) {
            try {
                const user = JSON.parse(userData) as User;
                // Restore state immediately for instant UI
                this._currentUser.set(user);
                this._isLoggedIn.set(true);

                // Silent background sync
                this.syncProfile().subscribe();
            } catch {
                // Corrupted data in localStorage
                this.clearLocalStorage();
            }
        }
    }

    // ─── Sync Profile from Server ────────────────────────────────────────────────
    syncProfile(): Observable<any> {
        return this.http.get<any>(`${this.authUrl}/profile`).pipe(
            tap((res) => {
                if (res?.success && res?.user) {
                    this.updateLocalState(res.user);
                }
            }),
            catchError((err: HttpErrorResponse) => {
                if (err.status === 401) {
                    this.logout();
                }
                return of(null);
            })
        );
    }

    // ─── Register ─────────────────────────────────────────────────────────────────
    register(userData: Partial<User> & { password: string }): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.authUrl}/register`, userData);
    }

    // ─── Login with Password ──────────────────────────────────────────────────────
    login(credentials: { email: string; password: string }): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.authUrl}/login`, credentials).pipe(
            tap((res) => {
                if (res?.success && res?.token && res?.user) {
                    this.handleAuthSuccess(res.token, res.user);
                }
            })
        );
    }

    // ─── OTP Flow ─────────────────────────────────────────────────────────────────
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

    // ─── Logout ───────────────────────────────────────────────────────────────────
    logout(): void {
        this.clearLocalStorage();
        this._currentUser.set(null);
        this._isLoggedIn.set(false);
    }

    // ─── Private Helpers ─────────────────────────────────────────────────────────
    private handleAuthSuccess(token: string, user: User): void {
        if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.removeItem('auth_prompt_shown');
        }
        this._currentUser.set(user);
        this._isLoggedIn.set(true);
    }

    private updateLocalState(user: User): void {
        if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('user', JSON.stringify(user));
        }
        this._currentUser.set(user);
        this._isLoggedIn.set(true);
    }

    private clearLocalStorage(): void {
        if (isPlatformBrowser(this.platformId)) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('auth_prompt_shown');
        }
    }
}