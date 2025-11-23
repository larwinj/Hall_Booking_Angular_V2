import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

import { User } from '../models/user.model';
import { ApiResponse, PaginatedResponse } from '../models/common.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  
  constructor(private http: HttpClient) {}

  /**
   * TODO: [GET] /api/v1/users
   * Expected: Optional query parameters for filtering (role, isActive, etc.)
   * Returns: List of users (admin only - sees all users, moderator sees customers)
   */
  getUsers(filters?: any): Observable<User[]> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get<ApiResponse<User[]>>('https://w8fshmjw-8000.inc1.devtunnels.ms/users', { params })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch users');
        }),
        catchError(error => {
          console.error('Error fetching users:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/users/paginated
   * Expected: Query parameters for pagination and filters
   * Returns: Paginated list of users
   */
  getUsersPaginated(page: number = 1, pageSize: number = 10, filters?: any): Observable<PaginatedResponse<User>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get<ApiResponse<PaginatedResponse<User>>>('https://w8fshmjw-8000.inc1.devtunnels.ms/users/paginated', { params })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch paginated users');
        }),
        catchError(error => {
          console.error('Error fetching paginated users:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/users/{id}
   * Expected: User ID in path parameter
   * Returns: Single user with detailed information
   */
  getUserById(id: number): Observable<User> {
    return this.http.get<ApiResponse<User>>(`https://w8fshmjw-8000.inc1.devtunnels.ms/users/${id}`)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch user details');
        }),
        catchError(error => {
          console.error('Error fetching user details:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/users/profile
   * Expected: JWT token in Authorization header
   * Returns: Current user's profile information
   */
  getUserProfile(): Observable<User> {
    return this.http.get<ApiResponse<User>>('https://w8fshmjw-8000.inc1.devtunnels.ms/users/profile')
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch user profile');
        }),
        catchError(error => {
          console.error('Error fetching user profile:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [PUT] /api/v1/users/profile
   * Expected: Updated user data in request body
   * Returns: Updated user profile
   */
  updateUserProfile(userData: Partial<User>): Observable<User> {
    return this.http.put<ApiResponse<User>>('https://w8fshmjw-8000.inc1.devtunnels.ms/users/profile', userData)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to update user profile');
        }),
        catchError(error => {
          console.error('Error updating user profile:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [PUT] /api/v1/users/{id}
   * Expected: User ID in path, updated user data in body (admin only)
   * Returns: Updated user
   */
  updateUser(id: number, userData: Partial<User>): Observable<User> {
    return this.http.put<ApiResponse<User>>(`https://w8fshmjw-8000.inc1.devtunnels.ms/users/${id}`, userData)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to update user');
        }),
        catchError(error => {
          console.error('Error updating user:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [PATCH] /api/v1/users/{id}/activate
   * Expected: User ID in path parameter (admin only)
   * Returns: Updated user with isActive = true
   */
  activateUser(id: number): Observable<User> {
    return this.http.patch<ApiResponse<User>>(`https://w8fshmjw-8000.inc1.devtunnels.ms/users/${id}/activate`, {})
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to activate user');
        }),
        catchError(error => {
          console.error('Error activating user:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [PATCH] /api/v1/users/{id}/deactivate
   * Expected: User ID in path parameter (admin only)
   * Returns: Updated user with isActive = false
   */
  deactivateUser(id: number): Observable<User> {
    return this.http.patch<ApiResponse<User>>(`https://w8fshmjw-8000.inc1.devtunnels.ms/users/${id}/deactivate`, {})
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to deactivate user');
        }),
        catchError(error => {
          console.error('Error deactivating user:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [DELETE] /api/v1/users/{id}
   * Expected: User ID in path parameter (hard delete, admin only - use with caution)
   * Returns: Success confirmation
   */
  deleteUser(id: number): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`https://w8fshmjw-8000.inc1.devtunnels.ms/users/${id}`)
      .pipe(
        map(response => {
          if (response.success) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to delete user');
        }),
        catchError(error => {
          console.error('Error deleting user:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [POST] /api/v1/users/change-password
   * Expected: { currentPassword, newPassword } in request body
   * Returns: Success confirmation
   */
  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    const passwordData = { currentPassword, newPassword };
    
    return this.http.post<ApiResponse<any>>('https://w8fshmjw-8000.inc1.devtunnels.ms/users/change-password', passwordData)
      .pipe(
        map(response => {
          if (response.success) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to change password');
        }),
        catchError(error => {
          console.error('Error changing password:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/users/stats
   * Expected: Optional query parameters for filtering (admin only)
   * Returns: User statistics (total users, by role, active/inactive counts)
   */
  getUserStats(filters?: any): Observable<any> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get<ApiResponse<any>>('https://w8fshmjw-8000.inc1.devtunnels.ms/users/stats', { params })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch user stats');
        }),
        catchError(error => {
          console.error('Error fetching user stats:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/users/customers
   * Expected: Optional query parameters for filtering
   * Returns: List of users with role 'customer'
   */
  getCustomers(filters?: any): Observable<User[]> {
    const customerFilters = { ...filters, role: 'customer' };
    return this.getUsers(customerFilters);
  }

  /**
   * TODO: [GET] /api/v1/users/moderators
   * Expected: Optional query parameters for filtering (admin only)
   * Returns: List of users with role 'moderator'
   */
  getModerators(filters?: any): Observable<User[]> {
    const moderatorFilters = { ...filters, role: 'moderator' };
    return this.getUsers(moderatorFilters);
  }
}