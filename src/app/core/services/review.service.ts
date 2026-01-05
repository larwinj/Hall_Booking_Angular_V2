import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Review } from '../models/review.model';

@Injectable({
    providedIn: 'root'
})
export class ReviewService {
    private readonly API_BASE_URL = 'http://127.0.0.1:8000';

    constructor(private http: HttpClient) { }

    /**
     * Get all reviews for a specific room
     * [GET] /reviews/room/{room_id}
     */
    getReviewsByRoom(roomId: number): Observable<Review[]> {
        return this.http.get<Review[]>(`${this.API_BASE_URL}/reviews/room/${roomId}`);
    }

    /**
     * Get review by booking ID
     * [GET] /reviews/booking/{booking_id}
     */
    getReviewByBooking(bookingId: number): Observable<Review | null> {
        return this.http.get<Review | null>(`${this.API_BASE_URL}/reviews/booking/${bookingId}`);
    }

    /**
     * Create or update a review
     * [POST] /reviews
     */
    createOrUpdateReview(bookingId: number, roomId: number, rating: number, comment?: string): Observable<Review> {
        return this.http.post<Review>(`${this.API_BASE_URL}/reviews`, {
            booking_id: bookingId,
            room_id: roomId,
            rating: rating,
            comment: comment || null
        });
    }
}
