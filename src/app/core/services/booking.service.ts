import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

import { Booking, BookingRequest, BookingStats } from '../models/booking.model';
import { ApiResponse, PaginatedResponse } from '../models/common.model';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  
  constructor(private http: HttpClient) {}

  /**
   * TODO: [GET] /api/v1/bookings
   * Expected: Optional query parameters for filtering (status, userId, venueId, etc.)
   * Returns: List of bookings based on user role (customers see their own, moderators see venue bookings, admin sees all)
   */
  getBookings(filters?: any): Observable<Booking[]> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get<ApiResponse<Booking[]>>('TODO_BACKEND_URL/bookings', { params })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch bookings');
        }),
        catchError(error => {
          console.error('Error fetching bookings:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/bookings/paginated
   * Expected: Query parameters for pagination and filters
   * Returns: Paginated list of bookings
   */
  getBookingsPaginated(page: number = 1, pageSize: number = 10, filters?: any): Observable<PaginatedResponse<Booking>> {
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

    return this.http.get<ApiResponse<PaginatedResponse<Booking>>>('TODO_BACKEND_URL/bookings/paginated', { params })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch paginated bookings');
        }),
        catchError(error => {
          console.error('Error fetching paginated bookings:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/bookings/{id}
   * Expected: Booking ID in path parameter
   * Returns: Single booking with detailed information
   */
  getBookingById(id: number): Observable<Booking> {
    return this.http.get<ApiResponse<Booking>>(`TODO_BACKEND_URL/bookings/${id}`)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch booking details');
        }),
        catchError(error => {
          console.error('Error fetching booking details:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [POST] /api/v1/bookings
   * Expected: BookingRequest object in request body
   * Returns: Created booking with assigned ID and calculated total cost
   */
  createBooking(booking: BookingRequest): Observable<Booking> {
    return this.http.post<ApiResponse<Booking>>('TODO_BACKEND_URL/bookings', booking)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to create booking');
        }),
        catchError(error => {
          console.error('Error creating booking:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [PUT] /api/v1/bookings/{id}
   * Expected: Booking ID in path, updated booking data in body
   * Returns: Updated booking (for rescheduling, status updates)
   */
  updateBooking(id: number, booking: Partial<Booking>): Observable<Booking> {
    return this.http.put<ApiResponse<Booking>>(`TODO_BACKEND_URL/bookings/${id}`, booking)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to update booking');
        }),
        catchError(error => {
          console.error('Error updating booking:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [PATCH] /api/v1/bookings/{id}/cancel
   * Expected: Booking ID in path parameter
   * Returns: Cancelled booking with updated status
   */
  cancelBooking(id: number): Observable<Booking> {
    return this.http.patch<ApiResponse<Booking>>(`TODO_BACKEND_URL/bookings/${id}/cancel`, {})
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to cancel booking');
        }),
        catchError(error => {
          console.error('Error cancelling booking:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [PATCH] /api/v1/bookings/{id}/complete
   * Expected: Booking ID in path parameter (usually called by moderator/admin after event)
   * Returns: Completed booking with updated status
   */
  completeBooking(id: number): Observable<Booking> {
    return this.http.patch<ApiResponse<Booking>>(`TODO_BACKEND_URL/bookings/${id}/complete`, {})
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to complete booking');
        }),
        catchError(error => {
          console.error('Error completing booking:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/bookings/my-bookings
   * Expected: JWT token in Authorization header (for customers)
   * Returns: List of bookings made by the current customer
   */
  getMyBookings(): Observable<Booking[]> {
    return this.http.get<ApiResponse<Booking[]>>('TODO_BACKEND_URL/bookings/my-bookings')
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch my bookings');
        }),
        catchError(error => {
          console.error('Error fetching my bookings:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/bookings/venue/{venueId}
   * Expected: Venue ID in path (for moderators to see bookings for their venues)
   * Returns: List of bookings for the specific venue
   */
  getVenueBookings(venueId: number): Observable<Booking[]> {
    return this.http.get<ApiResponse<Booking[]>>(`TODO_BACKEND_URL/bookings/venue/${venueId}`)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch venue bookings');
        }),
        catchError(error => {
          console.error('Error fetching venue bookings:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/bookings/my-venue-bookings
   * Expected: JWT token in Authorization header (for moderators)
   * Returns: List of bookings for all venues owned by the current moderator
   */
  getMyVenueBookings(): Observable<Booking[]> {
    return this.http.get<ApiResponse<Booking[]>>('TODO_BACKEND_URL/bookings/my-venue-bookings')
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch my venue bookings');
        }),
        catchError(error => {
          console.error('Error fetching my venue bookings:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/bookings/stats
   * Expected: Optional query parameters for filtering by date range, venue, etc.
   * Returns: Booking statistics (total bookings, revenue, etc.)
   */
  getBookingStats(filters?: any): Observable<BookingStats> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get<ApiResponse<BookingStats>>('TODO_BACKEND_URL/bookings/stats', { params })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch booking stats');
        }),
        catchError(error => {
          console.error('Error fetching booking stats:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [POST] /api/v1/bookings/calculate-cost
   * Expected: Booking details (roomId, date, checkIn/Out times, beverages)
   * Returns: Calculated total cost including room charges and beverage costs
   */
  calculateBookingCost(booking: Partial<BookingRequest>): Observable<{ totalCost: number; breakdown: any }> {
    return this.http.post<ApiResponse<{ totalCost: number; breakdown: any }>>('TODO_BACKEND_URL/bookings/calculate-cost', booking)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to calculate booking cost');
        }),
        catchError(error => {
          console.error('Error calculating booking cost:', error);
          return throwError(() => error);
        })
      );
  }
}