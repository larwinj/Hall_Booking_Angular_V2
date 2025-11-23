import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

import { User, AuthResponse, LoginRequest, RegisterRequest } from '../models/user.model';
import { ApiResponse } from '../models/common.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly JWT_TOKEN = 'jwt_token';
  private readonly REFRESH_TOKEN = 'refresh_token';
  private readonly USER_DATA = 'user_data';
  
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadUserFromStorage();
  }

  /**
   * TODO: [POST] /api/v1/auth/login
   * Expected: LoginRequest { email, password }
   * Returns: ApiResponse<AuthResponse> with user data and JWT token
   */
  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>('TODO_BACKEND_URL/auth/login', credentials)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Login failed');
        }),
        tap(authResponse => {
          this.setSession(authResponse);
          this.currentUserSubject.next(authResponse.user);
        }),
        catchError(error => {
          console.error('Login error:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [POST] /api/v1/auth/register
   * Expected: RegisterRequest with user details
   * Returns: ApiResponse<AuthResponse> with created user and token
   */
  register(userData: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>('TODO_BACKEND_URL/auth/register', userData)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Registration failed');
        }),
        tap(authResponse => {
          this.setSession(authResponse);
          this.currentUserSubject.next(authResponse.user);
        }),
        catchError(error => {
          console.error('Registration error:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [POST] /api/v1/auth/refresh
   * Expected: RefreshToken in request body
   * Returns: New JWT token
   */
  refreshToken(): Observable<string> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    return this.http.post<ApiResponse<{ token: string }>>('TODO_BACKEND_URL/auth/refresh', {
      refreshToken
    }).pipe(
      map(response => {
        if (response.success && response.data) {
          this.setToken(response.data.token);
          return response.data.token;
        }
        throw new Error('Token refresh failed');
      }),
      catchError(error => {
        this.logout();
        return throwError(() => error);
      })
    );
  }

  /**
   * TODO: [POST] /api/v1/auth/logout
   * Expected: JWT token in Authorization header
   * Returns: Success message
   */
  logout(): Observable<any> {
    return this.http.post('TODO_BACKEND_URL/auth/logout', {}).pipe(
      tap(() => this.doLogout()),
      catchError(error => {
        // Even if logout fails on server, clear local session
        this.doLogout();
        return throwError(() => error);
      })
    );
  }

  /**
   * Clear local session and redirect to login
   */
  doLogout(): void {
    this.removeTokens();
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    return !!token && !this.isTokenExpired(token);
  }

  /**
   * Get current user
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Get user role
   */
  getUserRole(): string | null {
    const user = this.getCurrentUser();
    return user?.role || null;
  }

  /**
   * Check if user has specific role
   */
  hasRole(role: string): boolean {
    return this.getUserRole() === role;
  }

  /**
   * Get JWT token from storage
   */
  getToken(): string | null {
    return localStorage.getItem(this.JWT_TOKEN);
  }

  /**
   * Get refresh token from storage
   */
  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN);
  }

  /**
   * Set authentication session
   */
  private setSession(authResponse: AuthResponse): void {
    this.setToken(authResponse.token);
    if (authResponse.refreshToken) {
      localStorage.setItem(this.REFRESH_TOKEN, authResponse.refreshToken);
    }
    localStorage.setItem(this.USER_DATA, JSON.stringify(authResponse.user));
  }

  /**
   * Set JWT token
   */
  private setToken(token: string): void {
    localStorage.setItem(this.JWT_TOKEN, token);
  }

  /**
   * Remove all authentication tokens
   */
  private removeTokens(): void {
    localStorage.removeItem(this.JWT_TOKEN);
    localStorage.removeItem(this.REFRESH_TOKEN);
    localStorage.removeItem(this.USER_DATA);
  }

  /**
   * Load user from localStorage on app initialization
   */
  private loadUserFromStorage(): void {
    const token = this.getToken();
    const userData = localStorage.getItem(this.USER_DATA);
    
    if (token && userData && !this.isTokenExpired(token)) {
      try {
        const user: User = JSON.parse(userData);
        this.currentUserSubject.next(user);
      } catch (error) {
        console.error('Error parsing user data from storage:', error);
        this.removeTokens();
      }
    } else {
      this.removeTokens();
    }
  }

  /**
   * Check if JWT token is expired
   */
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp < currentTime;
    } catch (error) {
      return true;
    }
  }
}