import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Booking,
  BookingFormData,
  BookingCreateRequest,
  BookingRescheduleRequest,
  BookingCancelRequest
} from '../../../core/models/booking.model';

// Re-export for convenience (use type-only export for TypeScript isolated modules)
export type { Booking, BookingFormData } from '../../../core/models/booking.model';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private readonly API_BASE_URL = 'http://127.0.0.1:8000';

  constructor(private http: HttpClient) { }

  /**
   * Transform form data to backend API format and create booking
   * [POST] /bookings
   */
  createBooking(formData: BookingFormData, userId: number): Observable<Booking> {
    const bookingRequest: BookingCreateRequest = {
      room_id: formData.roomId,
      date: formData.date, // YYYY-MM-DD format
      start_time: formData.checkInTime, // HH:MM format
      end_time: formData.checkOutTime, // HH:MM format
      customers: [
        {
          user_id: userId,
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          address: formData.address,
          phone: formData.phone
        }
      ],
      addons: formData.selectedAddons.map(addon => ({
        addon_id: addon.addon_id,
        quantity: addon.quantity
      }))
    };

    console.log('Sending booking request:', bookingRequest);
    return this.http.post<Booking>(`${this.API_BASE_URL}/bookings`, bookingRequest);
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
   * [POST] /bookings/{id}/reschedule
   */
  rescheduleBooking(id: number, request: BookingRescheduleRequest): Observable<any> {
    return this.http.post(`${this.API_BASE_URL}/bookings/${id}/reschedule`, request);
  }

  /**
   * Cancel booking
   * [POST] /bookings/{id}/cancel
  */
  cancelBooking(id: number, request: BookingCancelRequest): Observable<any> {
    return this.http.post(`${this.API_BASE_URL}/bookings/${id}/cancel`, request);
  }

  /**
   * Complete booking (mark as completed)
   * [POST] /bookings/{id}/complete
   */
  completeBooking(id: number): Observable<any> {
    return this.http.post(`${this.API_BASE_URL}/bookings/${id}/complete`, {});
  }

  /**
   * Submit or update a review for a booking
   * [POST] /reviews
   */
  submitReview(bookingId: number, roomId: number, rating: number, comment?: string): Observable<any> {
    return this.http.post(`${this.API_BASE_URL}/reviews`, {
      booking_id: bookingId,
      room_id: roomId,
      rating: rating,
      comment: comment || null
    });
  }

  /**
   * Get existing review for a booking
   * [GET] /reviews/booking/{booking_id}
   */
  getReviewByBooking(bookingId: number): Observable<any> {
    return this.http.get(`${this.API_BASE_URL}/reviews/booking/${bookingId}`);
  }

  /**
   * Format booking datetime for display
   */
  formatDateTimeDisplay(isoString: string): { date: string; time: string } {
    const dateObj = new Date(isoString);
    const date = dateObj.toLocaleDateString();
    const time = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return { date, time };
  }
}
