import { Injectable, Injector } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, filter, take, switchMap } from 'rxjs/operators';
import { AuthService } from '../../features/auth/services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);

  constructor(private injector: Injector) { }

  private get authService(): AuthService {
    return this.injector.get(AuthService);
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Add credentials to support cookies
    const authReq = req.clone({
      setHeaders: this.getAuthHeaders(req),
      withCredentials: true // Important for cookie-based authentication
    });

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          return this.handle401Error(authReq, next);
        }
        return throwError(() => error);
      })
    );
  }

  private getAuthHeaders(req?: HttpRequest<any>): { [key: string]: string } {
    const headers: { [key: string]: string } = {
      'Accept': 'application/json'
    };

    // Only set Content-Type for non-FormData requests
    // FormData requests need Angular to auto-set multipart/form-data with boundary
    if (!req || !(req.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    const token = this.authService.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private handle401Error(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      const refreshToken = this.authService.getRefreshToken();
      if (refreshToken) {
        return this.authService.refreshToken().pipe(
          switchMap((token: any) => {
            this.isRefreshing = false;
            this.refreshTokenSubject.next(token);

            // Retry the original request with new token
            const newRequest = request.clone({
              setHeaders: {
                ...this.getAuthHeaders(request)
              },
              withCredentials: true
            });

            return next.handle(newRequest);
          }),
          catchError((error) => {
            this.isRefreshing = false;
            this.authService.doLogout();
            return throwError(() => error);
          })
        );
      } else {
        this.authService.doLogout();
        return throwError(() => new Error('No refresh token available'));
      }
    }

    return this.refreshTokenSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap(() => {
        const newRequest = request.clone({
          setHeaders: {
            ...this.getAuthHeaders(request)
          },
          withCredentials: true
        });
        return next.handle(newRequest);
      })
    );
  }
}