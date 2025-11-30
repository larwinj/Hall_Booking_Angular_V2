import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RevenueData {
  total_revenue: number;
  completed_bookings: number;
  pending_bookings: number;
  cancelled_bookings: number;
  revenue_by_date: { date: string; amount: number }[];
  top_customers: { name: string; email: string; total_spent: number; bookings: number }[];
  monthly_revenue: { month: string; revenue: number }[];
  room_revenue: { room_name: string; revenue: number; bookings: number }[];
}

export interface BookingReportPDF {
  booking_id: number;
  filename: string;
}

@Injectable({
  providedIn: 'root'
})
export class RevenueService {
  private readonly API_BASE_URL = 'http://127.0.0.1:8000';

  constructor(private http: HttpClient) {}

  /**
   * Get revenue report for a venue
   * This uses the monthly report endpoint which includes revenue data
   */
  getRevenueReport(monthYear: string): Observable<any> {
    let params = new HttpParams().set('month_year', monthYear);
    return this.http.get<any>(`${this.API_BASE_URL}/analyticsreports/monthly`, { params });
  }

  /**
   * Get all bookings to calculate revenue
   */
  getAllBookings(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_BASE_URL}/bookings`);
  }

  /**
   * Download booking report as PDF
   */
  downloadBookingReport(bookingId: number): Observable<Blob> {
    return this.http.get(`${this.API_BASE_URL}/booking_reports/bookings/${bookingId}/download`, {
      responseType: 'blob'
    });
  }

  /**
   * Get booking report preview
   */
  getBookingReportPreview(bookingId: number): Observable<Blob> {
    return this.http.get(`${this.API_BASE_URL}/booking_reports/bookings/${bookingId}/preview`, {
      responseType: 'blob'
    });
  }

  /**
   * Get venue range report for date-based analytics
   */
  getVenueRangeReport(venueId: number, startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('venue_id', venueId.toString())
      .set('start_date', startDate)
      .set('end_date', endDate);
    return this.http.get<any>(`${this.API_BASE_URL}/venues/${venueId}/range-report`, { params });
  }
}
