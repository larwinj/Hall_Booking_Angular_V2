import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

import { Venue, Room, SearchFilters } from '../models/venue.model';
import { ApiResponse, PaginatedResponse } from '../models/common.model';

@Injectable({
  providedIn: 'root'
})
export class VenueService {
  
  constructor(private http: HttpClient) {}

  /**
   * TODO: [GET] /api/v1/venues
   * Expected: Optional query parameters for filtering (city, capacity, etc.)
   * Returns: List of venues visible to current role (customer sees all active, moderator sees owned, admin sees all)
   */
  getVenues(filters?: SearchFilters): Observable<Venue[]> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = (filters as any)[key];
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get<ApiResponse<Venue[]>>('TODO_BACKEND_URL/venues', { params })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch venues');
        }),
        catchError(error => {
          console.error('Error fetching venues:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/venues/paginated
   * Expected: Query parameters for pagination (page, pageSize) and filters
   * Returns: Paginated list of venues
   */
  getVenuesPaginated(page: number = 1, pageSize: number = 10, filters?: SearchFilters): Observable<PaginatedResponse<Venue>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = (filters as any)[key];
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get<ApiResponse<PaginatedResponse<Venue>>>('TODO_BACKEND_URL/venues/paginated', { params })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch venues');
        }),
        catchError(error => {
          console.error('Error fetching paginated venues:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/venues/{id}
   * Expected: Venue ID in path parameter
   * Returns: Single venue with detailed information including rooms
   */
  getVenueById(id: number): Observable<Venue> {
    return this.http.get<ApiResponse<Venue>>(`TODO_BACKEND_URL/venues/${id}`)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch venue details');
        }),
        catchError(error => {
          console.error('Error fetching venue details:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [POST] /api/v1/venues
   * Expected: Venue object in request body (moderator creates venues they own)
   * Returns: Created venue with assigned ID
   */
  createVenue(venue: Partial<Venue>): Observable<Venue> {
    return this.http.post<ApiResponse<Venue>>('TODO_BACKEND_URL/venues', venue)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to create venue');
        }),
        catchError(error => {
          console.error('Error creating venue:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [PUT] /api/v1/venues/{id}
   * Expected: Venue ID in path, updated venue data in body (only owner can update)
   * Returns: Updated venue
   */
  updateVenue(id: number, venue: Partial<Venue>): Observable<Venue> {
    return this.http.put<ApiResponse<Venue>>(`TODO_BACKEND_URL/venues/${id}`, venue)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to update venue');
        }),
        catchError(error => {
          console.error('Error updating venue:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [DELETE] /api/v1/venues/{id}
   * Expected: Venue ID in path (soft delete, set isActive = false)
   * Returns: Success confirmation
   */
  deleteVenue(id: number): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`TODO_BACKEND_URL/venues/${id}`)
      .pipe(
        map(response => {
          if (response.success) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to delete venue');
        }),
        catchError(error => {
          console.error('Error deleting venue:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/venues/{venueId}/rooms
   * Expected: Venue ID in path parameter
   * Returns: List of rooms for the specific venue
   */
  getVenueRooms(venueId: number): Observable<Room[]> {
    return this.http.get<ApiResponse<Room[]>>(`TODO_BACKEND_URL/venues/${venueId}/rooms`)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch venue rooms');
        }),
        catchError(error => {
          console.error('Error fetching venue rooms:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [POST] /api/v1/venues/{venueId}/rooms
   * Expected: Venue ID in path, room data in body (only venue owner can add rooms)
   * Returns: Created room
   */
  addRoomToVenue(venueId: number, room: Partial<Room>): Observable<Room> {
    return this.http.post<ApiResponse<Room>>(`TODO_BACKEND_URL/venues/${venueId}/rooms`, room)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to add room');
        }),
        catchError(error => {
          console.error('Error adding room:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [PUT] /api/v1/rooms/{id}
   * Expected: Room ID in path, updated room data in body
   * Returns: Updated room
   */
  updateRoom(id: number, room: Partial<Room>): Observable<Room> {
    return this.http.put<ApiResponse<Room>>(`TODO_BACKEND_URL/rooms/${id}`, room)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to update room');
        }),
        catchError(error => {
          console.error('Error updating room:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [DELETE] /api/v1/rooms/{id}
   * Expected: Room ID in path (soft delete)
   * Returns: Success confirmation
   */
  deleteRoom(id: number): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`TODO_BACKEND_URL/rooms/${id}`)
      .pipe(
        map(response => {
          if (response.success) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to delete room');
        }),
        catchError(error => {
          console.error('Error deleting room:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/rooms/{id}/availability
   * Expected: Room ID in path, date/time parameters in query
   * Returns: Boolean indicating if room is available for booking
   */
  checkRoomAvailability(roomId: number, date: string, checkInTime: string, checkOutTime: string): Observable<boolean> {
    const params = new HttpParams()
      .set('date', date)
      .set('checkInTime', checkInTime)
      .set('checkOutTime', checkOutTime);

    return this.http.get<ApiResponse<{ available: boolean }>>(`TODO_BACKEND_URL/rooms/${roomId}/availability`, { params })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data.available;
          }
          throw new Error(response.message || 'Failed to check availability');
        }),
        catchError(error => {
          console.error('Error checking room availability:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * TODO: [GET] /api/v1/venues/my-venues
   * Expected: JWT token in Authorization header (for moderators)
   * Returns: List of venues owned by the current moderator
   */
  getMyVenues(): Observable<Venue[]> {
    return this.http.get<ApiResponse<Venue[]>>('TODO_BACKEND_URL/venues/my-venues')
      .pipe(
        map(response => {
          if (response.success && response.data) {
            return response.data;
          }
          throw new Error(response.message || 'Failed to fetch my venues');
        }),
        catchError(error => {
          console.error('Error fetching my venues:', error);
          return throwError(() => error);
        })
      );
  }
}