import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { AuthTokens, LoginRequest, RegisterRequest, User, UserProfile } from '../models';

const TOKEN_KEY = 'ki_shaadi_token';
const REFRESH_TOKEN_KEY = 'ki_shaadi_refresh_token';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    // Check for existing token on init
    if (this.getToken()) {
      this.loadCurrentUser();
    }
  }

  login(credentials: LoginRequest): Observable<AuthTokens> {
    return this.http.post<AuthTokens>(`${environment.apiUrl}/auth/login/json`, credentials)
      .pipe(
        tap(tokens => {
          this.saveTokens(tokens);
          this.loadCurrentUser();
        })
      );
  }

  register(data: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${environment.apiUrl}/auth/register`, data)
      .pipe(
        tap(() => {
          // Auto-login after registration
          this.login({ email: data.email, password: data.password }).subscribe();
        })
      );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  refreshToken(): Observable<AuthTokens> {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    return this.http.post<AuthTokens>(`${environment.apiUrl}/auth/refresh`, {
      refresh_token: refreshToken
    }).pipe(
      tap(tokens => this.saveTokens(tokens))
    );
  }

  loadCurrentUser(): void {
    this.http.get<UserProfile>(`${environment.apiUrl}/users/me`)
      .subscribe({
        next: user => this.currentUserSubject.next(user),
        error: () => this.logout()
      });
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    return this.currentUserSubject.value?.role === 'admin';
  }

  private saveTokens(tokens: AuthTokens): void {
    localStorage.setItem(TOKEN_KEY, tokens.access_token);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token);
  }
}
