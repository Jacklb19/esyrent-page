import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, map, shareReplay, throwError } from 'rxjs';
import { AuthApiService } from './auth-api.service';
import { TokenStorageService } from './token-storage.service';
import { AuthResponse, AuthSession, LoginRequest, RegisterRequest } from '../models/auth.model';
import { UserRole } from '../models/user-role.model';

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private readonly authApi = inject(AuthApiService);
  private readonly storage = inject(TokenStorageService);
  private readonly router = inject(Router);

  private readonly sessionSignal = signal<AuthSession | null>(this.storage.load());
  private refreshRequest$: Observable<string> | null = null;

  readonly session = computed(() => this.sessionSignal());
  readonly currentUser = computed(() => this.sessionSignal()?.user ?? null);
  readonly role = computed(() => this.sessionSignal()?.user.role ?? null);
  readonly isAuthenticated = computed(() => !!this.sessionSignal()?.token);

  signIn(payload: LoginRequest): Observable<AuthSession> {
    return this.authApi.login(payload).pipe(map((response) => this.storeSession(response)));
  }

  register(payload: RegisterRequest): Observable<void> {
    return this.authApi.register(payload).pipe(map(() => void 0));
  }

  refreshSession(): Observable<string> {
    const activeSession = this.sessionSignal();
    if (!activeSession?.refreshToken) {
      this.logout();
      return throwError(() => new Error('No refresh token available'));
    }

    if (!this.refreshRequest$) {
      this.refreshRequest$ = this.authApi
        .refreshToken({ refreshToken: activeSession.refreshToken })
        .pipe(
          map((response) => this.storeSession(response).token),
          catchError((error) => {
            this.logout();
            return throwError(() => error);
          }),
          finalize(() => {
            this.refreshRequest$ = null;
          }),
          shareReplay(1)
        );
    }

    return this.refreshRequest$;
  }

  logout(): void {
    this.sessionSignal.set(null);
    this.storage.clear();
    void this.router.navigate(['/login']);
  }

  getAccessToken(): string | null {
    return this.sessionSignal()?.token ?? null;
  }

  shouldRefreshSoon(): boolean {
    const token = this.getAccessToken();
    if (!token) {
      return false;
    }

    const expiration = this.extractExpiration(token);
    if (!expiration) {
      return false;
    }

    return expiration - Date.now() < 60_000;
  }

  hasRole(expectedRoles: UserRole[]): boolean {
    const currentRole = this.role();
    return currentRole ? expectedRoles.includes(currentRole) : false;
  }

  private storeSession(response: AuthResponse): AuthSession {
    const session: AuthSession = {
      token: response.token,
      refreshToken: response.refreshToken,
      user: response.user
    };

    this.sessionSignal.set(session);
    this.storage.save(session);
    return session;
  }

  private extractExpiration(token: string): number | null {
    try {
      const payload = JSON.parse(atob(token.split('.')[1] ?? ''));
      return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
    } catch {
      return null;
    }
  }
}
