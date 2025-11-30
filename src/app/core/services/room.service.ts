import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Room, Addon } from '../models/room.model';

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
     * Get addons for a specific room or venue
     * [GET] /addons?room_id={roomId} or /addons?venue_id={venueId}
     */
    getAddonsByRoom(roomId: number): Observable<Addon[]> {
        return this.http.get<Addon[]>(`${this.API_BASE_URL}/addons?room_id=${roomId}`);
    }

    getAddonsByVenue(venueId: number): Observable<Addon[]> {
        return this.http.get<Addon[]>(`${this.API_BASE_URL}/addons?venue_id=${venueId}`);
    }
}
