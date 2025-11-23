import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface Venue {
  id?: number;
  name: string;
  location: string;
  description?: string;
  capacity: number;
  amenities: string[];
  price_per_hour: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface VenueCreate {
  name: string;
  location: string;
  description?: string;
  capacity: number;
  amenities: string[];
  price_per_hour: number;
}

@Injectable({
  providedIn: 'root'
})
export class VenueService {
  private readonly API_BASE_URL = 'http://localhost:8000';

  constructor(private http: HttpClient) {}

  /**
   * Get all venues
   * [GET] /venues
   */
  getVenues(): Observable<Venue[]> {
    return this.http.get<Venue[]>(`${this.API_BASE_URL}/venues`);
  }

  /**
   * Get venue by ID
   * [GET] /venues/{id}
   */
  getVenue(id: number): Observable<Venue> {
    return this.http.get<Venue>(`${this.API_BASE_URL}/venues/${id}`);
  }

  /**
   * Create new venue (Admin only)
   * [POST] /venues
   */
  createVenue(venue: VenueCreate): Observable<Venue> {
    return this.http.post<Venue>(`${this.API_BASE_URL}/venues`, venue);
  }

  /**
   * Update venue (Admin only)
   * [PUT] /venues/{id}
   */
  updateVenue(id: number, venue: Partial<VenueCreate>): Observable<Venue> {
    return this.http.put<Venue>(`${this.API_BASE_URL}/venues/${id}`, venue);
  }

  /**
   * Delete venue (Admin only)
   * [DELETE] /venues/{id}
   */
  deleteVenue(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE_URL}/venues/${id}`);
  }

  /**
   * Get moderator's assigned venues
   * [GET] /venues/my
   */
  getMyVenues(): Observable<Venue[]> {
    return this.http.get<Venue[]>(`${this.API_BASE_URL}/venues/my`);
  }
}