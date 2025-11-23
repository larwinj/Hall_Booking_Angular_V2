import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

import { User, UserCreate, TokenPair, LoginRequest, RegisterRequest, UserProfile } from '../models/user.model';
import { ApiResponse } from '../models/common.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly JWT_TOKEN = 'jwt_token';
  private readonly REFRESH_TOKEN = 'refresh_token';
  private readonly USER_DATA = 'user_data';
  private readonly API_BASE_URL = 'https://w8fshmjw-8000.inc1.devtunnels.ms';
  
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadUserFromStorage();
  }

  /**
   * Login user with backend authentication
   * [POST] /auth/login
   */
  login(credentials: { email: string; password: string }): Observable<TokenPair> {
    const loginRequest: LoginRequest = {
      username: credentials.email, // Backend expects 'username' field
      password: credentials.password
    };

    return this.http.post<TokenPair>(`${this.API_BASE_URL}/auth/login`, loginRequest)
      .pipe(
        tap(tokenPair => {
          this.setTokens(tokenPair);
          // Decode user info from token
          const userInfo = this.decodeToken(tokenPair.access_token);
          if (userInfo) {
            const user: User = {
              id: userInfo.sub,
              email: credentials.email,
              role: userInfo.role || 'customer',
              is_active: true
            };
            this.currentUserSubject.next(user);
            localStorage.setItem(this.USER_DATA, JSON.stringify(user));
          }
        }),
        catchError(error => {
          console.error('Login error:', error);
          const errorMessage = error.error?.detail || 'Login failed. Please try again.';
          return throwError(() => ({ userMessage: errorMessage }));
        })
      );
  }

  /**
   * Register new user
   * [POST] /auth/signup
   */
  register(userData: RegisterRequest): Observable<User> {
    const userCreate: UserCreate = {
      email: userData.email,
      password: userData.password
    };

    return this.http.post<User>(`${this.API_BASE_URL}/auth/signup`, userCreate)
      .pipe(
        tap(user => {
          this.currentUserSubject.next(user);
          localStorage.setItem(this.USER_DATA, JSON.stringify(user));
        }),
        catchError(error => {
          console.error('Registration error:', error);
          const errorMessage = error.error?.detail || 'Registration failed. Please try again.';
          return throwError(() => ({ userMessage: errorMessage }));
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

    return this.http.post<ApiResponse<{ token: string }>>('https://w8fshmjw-8000.inc1.devtunnels.ms/auth/refresh', {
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
   * Logout user
   * [POST] /auth/logout
   */
  logout(): Observable<any> {
    const token = this.getToken();
    
    if (!token) {
      this.doLogout();
      return new Observable(observer => {
        observer.next({ success: true, message: 'Logged out successfully' });
        observer.complete();
      });
    }

    return this.http.post(`${this.API_BASE_URL}/auth/logout`, {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).pipe(
      tap(() => this.doLogout()),
      catchError(error => {
        // Even if logout fails on server, clear local session
        this.doLogout();
        return new Observable(observer => {
          observer.next({ success: true, message: 'Logged out successfully' });
          observer.complete();
        });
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
   * Set authentication tokens from TokenPair
   */
  private setTokens(tokenPair: TokenPair): void {
    localStorage.setItem(this.JWT_TOKEN, tokenPair.access_token);
    localStorage.setItem(this.REFRESH_TOKEN, tokenPair.refresh_token);
  }

  /**
   * Decode JWT token to get user info
   */
  private decodeToken(token: string): any {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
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