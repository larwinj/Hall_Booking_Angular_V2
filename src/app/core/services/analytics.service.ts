import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AnalyticsReport {
  venue_id: number;
  total_bookings: number;
  total_revenue: number;
  occupancy_rate: number;
  average_rating: number;
  peak_hours: string[];
  booking_trend: { date: string; count: number }[];
  top_addons: { addon_name: string; count: number }[];
}

export interface MonthlyReport {
  venue_id: number;
  month: string;
  total_bookings: number;
  total_revenue: number;
  occupancy_rate: number;
  booking_details: any[];
}

export interface RevenueReport {
  venue_id: number;
  total_revenue: number;
  completed_bookings: number;
  pending_bookings: number;
  cancelled_bookings: number;
  revenue_by_date: { date: string; amount: number }[];
  top_customers: { customer_name: string; revenue: number }[];
}

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private readonly API_BASE_URL = 'http://127.0.0.1:8000';

  constructor(private http: HttpClient) {}

  /**
   * Get venue analytics report
   * [GET] /analyticsreports/venue-report
   */
  getVenueAnalytics(venueId: number, days: number = 7): Observable<AnalyticsReport> {
    let params = new HttpParams()
      .set('venue_id', venueId.toString())
      .set('days', days.toString());
    return this.http.get<AnalyticsReport>(`${this.API_BASE_URL}/analyticsreports/venue-report`, { params });
  }

  /**
   * Get monthly report for moderator's venue
   * [GET] /analyticsreports/monthly
   */
  getMonthlyReport(monthYear: string): Observable<MonthlyReport> {
    let params = new HttpParams().set('month_year', monthYear);
    return this.http.get<MonthlyReport>(`${this.API_BASE_URL}/analyticsreports/monthly`, { params });
  }

  /**
   * Get location-based analytics
   * [GET] /analyticsreports/location-analytics
   */
  getLocationAnalytics(city: string): Observable<any> {
    let params = new HttpParams().set('city', city);
    return this.http.get<any>(`${this.API_BASE_URL}/analyticsreports/location-analytics`, { params });
  }
}
