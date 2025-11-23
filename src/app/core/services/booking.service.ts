import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Booking {
  id?: number;
  room_id: number;
  user_id?: number;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  total_cost: number;
  booking_code: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
  addons?: BookingAddon[];
  room?: any; // Will be populated from room service
  user?: any; // Will be populated from user service
}

export interface BookingAddon {
  addon_id: number;
  quantity: number;
  subtotal: number;
}

export interface BookingCreate {
  room_id: number;
  start_time: string;
  end_time: string;
  addons?: { addon_id: number; quantity: number }[];
  notes?: string;
}

export interface BookingUpdate {
  start_time?: string;
  end_time?: string;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private readonly API_BASE_URL = 'http://localhost:8000';

  constructor(private http: HttpClient) {}

  /**
   * Create new booking
   * [POST] /bookings
   */
  createBooking(booking: BookingCreate): Observable<Booking> {
    return this.http.post<Booking>(`${this.API_BASE_URL}/bookings`, booking);
  }

  /**
   * Get user's bookings
   * [GET] /bookings/me
   */
  getMyBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.API_BASE_URL}/bookings/me`);
  }

  /**
   * Get all bookings (admin/moderator)
   * [GET] /bookings
   */
  getAllBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.API_BASE_URL}/bookings`);
  }

  /**
   * Get booking by ID
   * [GET] /bookings/{id}
   */
  getBooking(id: number): Observable<Booking> {
    return this.http.get<Booking>(`${this.API_BASE_URL}/bookings/${id}`);
  }

  /**
   * Reschedule booking
   * [PUT] /bookings/{id}/reschedule
   */
  rescheduleBooking(id: number, update: BookingUpdate): Observable<Booking> {
    return this.http.put<Booking>(`${this.API_BASE_URL}/bookings/${id}/reschedule`, update);
  }

  /**
   * Cancel booking
   * [POST] /bookings/{id}/cancel
   */
  cancelBooking(id: number, reason: string): Observable<Booking> {
    return this.http.post<Booking>(`${this.API_BASE_URL}/bookings/${id}/cancel`, { reason });
  }

  /**
   * Complete booking (moderator/admin)
   * [POST] /bookings/{id}/complete
   */
  completeBooking(id: number): Observable<Booking> {
    return this.http.post<Booking>(`${this.API_BASE_URL}/bookings/${id}/complete`, {});
  }

  /**
   * Get booking conflicts for a room
   * [GET] /bookings/conflicts?room_id={room_id}&start_time={start}&end_time={end}
   */
  checkConflicts(roomId: number, startTime: string, endTime: string): Observable<Booking[]> {
    const params = `room_id=${roomId}&start_time=${startTime}&end_time=${endTime}`;
    return this.http.get<Booking[]>(`${this.API_BASE_URL}/bookings/conflicts?${params}`);
  }
}