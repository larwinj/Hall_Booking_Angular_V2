import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Room, SearchFilters, RoomAvailabilityResponse, RoomUnavailabilityResponse } from '../../../core/models/room.model';

export interface SearchResult {
  venues: any[];
  rooms: Room[];
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private readonly API_BASE_URL = 'http://127.0.0.1:8000';

  constructor(private http: HttpClient) { }

  /**
   * Search rooms with server-side filtering
   * [GET] /search/rooms?city={city}&venue_name={venue}&date={date}&start_time={start}&end_time={end}&capacity={capacity}&room_type={type}
   */
  searchRooms(filters: SearchFilters): Observable<Room[]> {
    let params = new HttpParams();

    if (filters.city) {
      params = params.set('city', filters.city);
    }
    if (filters.venue_name) {
      params = params.set('venue_name', filters.venue_name);
    }
    if (filters.date) {
      params = params.set('date', filters.date);
    }
    if (filters.start_time) {
      params = params.set('start_time', filters.start_time);
    }
    if (filters.end_time) {
      params = params.set('end_time', filters.end_time);
    }
    if (filters.capacity) {
      params = params.set('capacity', filters.capacity.toString());
    }
    if (filters.room_type) {
      params = params.set('room_type', filters.room_type);
    }

    return this.http.get<Room[]>(`${this.API_BASE_URL}/search/rooms`, { params });
  }

  /**
   * Get available time slots for a room on a specific date
   * [GET] /search/rooms/{roomId}/available-slots?search_date={date}
   */
  getRoomAvailableSlots(
    roomId: number,
    date: string,
    operatingStart: number = 8,
    operatingEnd: number = 22
  ): Observable<RoomAvailabilityResponse> {
    let params = new HttpParams()
      .set('search_date', date)
      .set('operating_start', operatingStart.toString())
      .set('operating_end', operatingEnd.toString());

    return this.http.get<RoomAvailabilityResponse>(
      `${this.API_BASE_URL}/search/rooms/${roomId}/available-slots`,
      { params }
    );
  }

  /**
   * Get unavailable (booked) time slots for a room on a specific date
   * [GET] /search/rooms/{roomId}/unavailable-slots?search_date={date}
   */
  getRoomUnavailableSlots(roomId: number, date: string): Observable<RoomUnavailabilityResponse> {
    const params = new HttpParams().set('search_date', date);

    return this.http.get<RoomUnavailabilityResponse>(
      `${this.API_BASE_URL}/search/rooms/${roomId}/unavailable-slots`,
      { params }
    );
  }

  /**
   * Get venue suggestions for autocomplete (if backend supports)
   */
  getVenueSuggestions(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_BASE_URL}/venues/suggestions`, {
      params: { q: query }
    });
  }
}