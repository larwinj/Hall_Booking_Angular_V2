import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface Venue {
  id?: number;
  name: string;
  location?: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  contact_phone?: string;
  contact_email?: string;
  capacity?: number;
  amenities?: string[];
  price_per_hour?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface VenueCreate {
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  description?: string;
  country_code?: string;
}

export interface VenueUpdate {
  name?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  description?: string;
}

export interface Room {
  id?: number;
  venue_id: number;
  name: string;
  type: string;
  capacity: number;
  rate_per_hour: number;
  amenities: string[];
  description?: string;
  room_images?: string[];
  is_active?: boolean;
  status?: boolean; // Room availability status
  venue_name?: string; // Venue name from backend
  created_at?: string;
}

export interface RoomCreate {
  name: string;
  type: string;
  capacity: number;
  rate_per_hour: number;
  amenities: string[];
  description?: string;
}

@Injectable({
  providedIn: 'root'
})
export class VenueService {
  private readonly API_BASE_URL = 'http://127.0.0.1:8000';

  constructor(private http: HttpClient) { }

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
  updateVenue(id: number, venue: Partial<VenueCreate> | FormData): Observable<Venue> {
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

  /**
   * Get rooms for a venue
   * [GET] /rooms?venue_id={venue_id}
   */
  getRoomsByVenue(venueId: number): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.API_BASE_URL}/rooms?venue_id=${venueId}`);
  }

  /**
   * Create a new room for a venue
   * [POST] /rooms
   */
  createRoom(formData: FormData): Observable<Room> {
    return this.http.post<Room>(`${this.API_BASE_URL}/rooms`, formData);
  }

  /**
   * Update room
   * [PATCH] /rooms/{room_id}
   */
  updateRoom(roomId: number, room: Partial<RoomCreate> | FormData): Observable<Room> {
    return this.http.patch<Room>(`${this.API_BASE_URL}/rooms/${roomId}`, room);
  }

  /**
   * Delete room
   * [DELETE] /rooms/{room_id}
   */
  deleteRoom(roomId: number): Observable<any> {
    return this.http.delete<any>(`${this.API_BASE_URL}/rooms/${roomId}`);
  }

  /**
   * Get room by ID
   * [GET] /rooms/{room_id}
   */
  getRoom(roomId: number): Observable<Room> {
    return this.http.get<Room>(`${this.API_BASE_URL}/rooms/${roomId}`);
  }

  /**
   * Toggle room availability status
   * [PATCH] /rooms/{room_id}/toggle-status
   */
  toggleRoomStatus(roomId: number): Observable<any> {
    return this.http.patch<any>(`${this.API_BASE_URL}/rooms/${roomId}/toggle-status`, {});
  }
}
