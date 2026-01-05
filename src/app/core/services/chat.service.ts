import { Injectable, EventEmitter } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, Subject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    rooms?: RoomResult[];
}

export interface RoomResult {
    id: number;
    name: string;
    venue_id: number;
    venue_name: string | null;
    city: string | null;
    address: string | null;
    capacity: number;
    rate_per_hour: number;
    type: string;
    amenities: string[];
    description: string | null;
    room_images: string[];
    status: boolean;
    average_rating: number;
}

export interface ChatResponse {
    message: string;
    rooms: RoomResult[] | null;
    session_id: string;
    has_room_results: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ChatService {
    private readonly API_BASE_URL = 'http://127.0.0.1:8000';
    private sessionId: string | null = null;
    private messagesSubject = new BehaviorSubject<ChatMessage[]>([]);
    private roomResultsSubject = new Subject<RoomResult[]>();
    private loadingSubject = new BehaviorSubject<boolean>(false);

    // Observable streams
    messages$ = this.messagesSubject.asObservable();
    roomResults$ = this.roomResultsSubject.asObservable();
    loading$ = this.loadingSubject.asObservable();

    constructor(private http: HttpClient) { }

    /**
     * Send a chat message to the AI backend
     */
    sendMessage(message: string): Observable<ChatResponse> {
        this.loadingSubject.next(true);

        // Add user message to local history immediately
        const userMessage: ChatMessage = {
            role: 'user',
            content: message,
            timestamp: new Date()
        };
        this.addMessage(userMessage);

        const payload = {
            message: message,
            session_id: this.sessionId
        };

        return this.http.post<ChatResponse>(`${this.API_BASE_URL}/ai/chat`, payload).pipe(
            tap(response => {
                console.log('ChatService: Received response from backend', response);
                this.sessionId = response.session_id;

                // Add assistant response to local history
                const assistantMessage: ChatMessage = {
                    role: 'assistant',
                    content: response.message,
                    timestamp: new Date(),
                    rooms: response.rooms || undefined
                };

                console.log('ChatService: Adding assistant message', assistantMessage.content.substring(0, 50));
                this.addMessage(assistantMessage);

                // Emit room results if present
                if (response.has_room_results && response.rooms) {
                    console.log('ChatService: Emitting room results', response.rooms.length);
                    this.roomResultsSubject.next(response.rooms);
                }

                this.loadingSubject.next(false);
            }),
            catchError(error => {
                console.error('ChatService: Error in sendMessage', error);
                this.loadingSubject.next(false);

                // Add error message
                const errorMessage: ChatMessage = {
                    role: 'assistant',
                    content: 'Sorry, I encountered an error. Please try again.',
                    timestamp: new Date()
                };
                this.addMessage(errorMessage);

                throw error;
            })
        );
    }

    /**
     * Clear the current chat session
     */
    clearSession(): Observable<any> {
        if (!this.sessionId) {
            this.messagesSubject.next([]);
            return new Observable(observer => {
                observer.next({ success: true });
                observer.complete();
            });
        }

        return this.http.delete(`${this.API_BASE_URL}/ai/chat/${this.sessionId}`).pipe(
            tap(() => {
                this.sessionId = null;
                this.messagesSubject.next([]);
            })
        );
    }

    /**
     * Get current messages
     */
    getMessages(): ChatMessage[] {
        return this.messagesSubject.getValue();
    }

    /**
     * Add a message to the local history
     */
    private addMessage(message: ChatMessage): void {
        const currentMessages = this.messagesSubject.getValue();
        this.messagesSubject.next([...currentMessages, message]);
    }

    /**
     * Check if chat is loading
     */
    isLoading(): boolean {
        return this.loadingSubject.getValue();
    }
}
