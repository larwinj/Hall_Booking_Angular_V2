import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Room {
  id?: number;
  name: string;
  venue_id: number;
  capacity: number;
  amenities: string[];
  hourly_rate: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  venue?: any; // Will be populated from venue data
}

export interface SearchFilters {
  city?: string;
  date?: string;
  capacity?: number;
  amenities?: string[];
  min_price?: number;
  max_price?: number;
}

export interface SearchResult {
  rooms: Room[];
  total_count: number;
  filters_applied: SearchFilters;
}

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private readonly API_BASE_URL = 'http://localhost:8000';

  constructor(private http: HttpClient) {}

  /**
   * Search rooms with filters
   * [GET] /search/rooms
   */
  searchRooms(filters: SearchFilters): Observable<Room[]> {
    const params = new URLSearchParams();
    
    if (filters.city) params.append('city', filters.city);
    if (filters.date) params.append('date', filters.date);
    if (filters.capacity) params.append('capacity', filters.capacity.toString());
    if (filters.min_price) params.append('min_price', filters.min_price.toString());
    if (filters.max_price) params.append('max_price', filters.max_price.toString());
    
    // Handle amenities array
    if (filters.amenities && filters.amenities.length > 0) {
      filters.amenities.forEach(amenity => {
        params.append('amenities', amenity);
      });
    }

    const queryString = params.toString();
    const url = queryString ? `${this.API_BASE_URL}/search/rooms?${queryString}` : `${this.API_BASE_URL}/search/rooms`;
    
    return this.http.get<Room[]>(url);
  }

  /**
   * Get available amenities for filtering
   * [GET] /search/amenities
   */
  getAvailableAmenities(): Observable<string[]> {
    return this.http.get<string[]>(`${this.API_BASE_URL}/search/amenities`);
  }

  /**
   * Get available cities for filtering
   * [GET] /search/cities
   */
  getAvailableCities(): Observable<string[]> {
    return this.http.get<string[]>(`${this.API_BASE_URL}/search/cities`);
  }

  /**
   * Quick search with basic text query
   * [GET] /search/quick?q={query}
   */
  quickSearch(query: string): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.API_BASE_URL}/search/quick?q=${encodeURIComponent(query)}`);
  }
}