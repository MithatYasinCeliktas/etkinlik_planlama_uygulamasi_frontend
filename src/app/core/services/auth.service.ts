import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, of, switchMap, tap, throwError } from 'rxjs';
import {
  User,
  AuthState,
  LoginRequest,
  RegisterRequest,
  ApiMessageResponse,
} from '../models';
import { environment } from '../../../environments/environment';
import { extractApiErrorMessage } from '../utils/http-error.util';
import { SessionStorageService } from './session-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly sessionStorage = inject(SessionStorageService);
  private readonly baseUrl = `${environment.apiBaseUrl}/users`;

  private readonly state = signal<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: false,
    error: null,
  });

  readonly isAuthenticated = computed(() => this.state().isAuthenticated);
  readonly currentUser = computed(() => this.state().user);
  readonly isLoading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);

  login(credentials: LoginRequest): Observable<void> {
    this.state.update((s) => ({ ...s, loading: true, error: null }));
    return this.http
      .post(`${this.baseUrl}/login`, credentials, { responseType: 'text' })
      .pipe(
        switchMap(() => this.http.get<User>(`${this.baseUrl}/me`)),
        tap((user) => this.setAuthenticated(this.toUser(user))),
        map(() => undefined),
        catchError((err: HttpErrorResponse) => this.handleAuthError(err))
      );
  }

  register(userData: RegisterRequest): Observable<User> {
    this.state.update((s) => ({ ...s, loading: true, error: null }));
    return this.http.post<User>(`${this.baseUrl}/register`, userData).pipe(
      tap((user) => this.setAuthenticated(this.toUser(user))),
      catchError((err: HttpErrorResponse) => this.handleAuthError(err))
    );
  }

  logout(): Observable<ApiMessageResponse> {
    return this.http.post(`${this.baseUrl}/logout`, {}, { responseType: 'text' }).pipe(
      tap(() => this.clearAuth()),
      map(() => ({ message: 'Oturum kapatıldı.' })),
      catchError(() => {
        this.clearAuth();
        return of({ message: 'Oturum kapatıldı.' });
      })
    );
  }

  checkSession(): Observable<boolean> {
    return this.http.get<User>(`${this.baseUrl}/me`).pipe(
      tap((user) => this.setAuthenticated(this.toUser(user))),
      map(() => true),
      catchError(() => {
        this.clearAuth();
        return of(false);
      })
    );
  }

  restoreFromStorage(): void {
    const user = this.sessionStorage.readUser();
    if (user) {
      this.state.update((s) => ({
        ...s,
        isAuthenticated: true,
        user,
      }));
    }
  }

  private toUser(raw: User): User {
    return {
      id: raw.id,
      email: raw.email,
      fullName: raw.fullName,
    };
  }

  private setAuthenticated(user: User): void {
    this.sessionStorage.persistUser(user);
    this.state.update((s) => ({
      ...s,
      isAuthenticated: true,
      user,
      loading: false,
      error: null,
    }));
  }

  private clearAuth(): void {
    this.sessionStorage.clearSession();
    this.state.update((s) => ({
      ...s,
      isAuthenticated: false,
      user: null,
      loading: false,
      error: null,
    }));
  }

  private handleAuthError(err: HttpErrorResponse): Observable<never> {
    const message = extractApiErrorMessage(err);
    this.state.update((s) => ({
      ...s,
      loading: false,
      error: message,
      isAuthenticated: false,
      user: null,
    }));
    return throwError(() => new Error(message));
  }
}
