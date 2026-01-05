import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Room, Addon } from '../../../core/models/room.model';

@Injectable({
    providedIn: 'root'
})
export class RoomService {
    private readonly API_BASE_URL = 'http://127.0.0.1:8000';

    constructor(private http: HttpClient) { }

    /**
     * Get all rooms across all venues
     * [GET] /rooms/getAll
     */
    getAllRooms(): Observable<Room[]> {
        return this.http.get<Room[]>(`${this.API_BASE_URL}/rooms/getAll`);
    }

    /**
     * Get rooms by venue ID
     * [GET] /rooms?venue_id={venueId}
     */
    getRoomsByVenue(venueId: number): Observable<Room[]> {
        return this.http.get<Room[]>(`${this.API_BASE_URL}/rooms?venue_id=${venueId}`);
    }

    /**
     * Get room by ID with full details
     * [GET] /rooms/{id}
     */
    getRoomById(roomId: number): Observable<Room> {
        return this.http.get<Room>(`${this.API_BASE_URL}/rooms/${roomId}`);
    }

    /**
     * Get addons for a specific room
     * [GET] /addons/by-room/{roomId}
     */
    getAddonsByRoom(roomId: number): Observable<Addon[]> {
        return this.http.get<Addon[]>(`${this.API_BASE_URL}/addons/by-room/${roomId}`);
    }

    getAddonsByVenue(venueId: number): Observable<Addon[]> {
        return this.http.get<Addon[]>(`${this.API_BASE_URL}/addons?venue_id=${venueId}`);
    }

    /**
     * Check if room is available for booking
     * [POST] /rooms/{roomId}/check-availability
     */
    checkAvailability(roomId: number, date: string, startTime: string, endTime: string): Observable<any> {
        return this.http.post(`${this.API_BASE_URL}/rooms/${roomId}/check-availability`, {
            date,
            start_time: startTime,
            end_time: endTime
        });
    }
}
