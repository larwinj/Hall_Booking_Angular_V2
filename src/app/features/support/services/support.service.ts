import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatRequest {
    message: string;
    session_id: string;
}

export interface ChatResponse {
    response: string;
    session_id: string;
    timestamp: string;
}

export interface HealthResponse {
    status: string;
    active_sessions: number;
    vector_store_loaded: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class SupportService {
    private readonly baseUrl = 'http://localhost:8000/api/support';

    constructor(private http: HttpClient) { }

    sendMessage(message: string, sessionId: string): Observable<ChatResponse> {
        const request: ChatRequest = {
            message,
            session_id: sessionId
        };
        return this.http.post<ChatResponse>(`${this.baseUrl}/chat`, request);
    }

    clearSession(sessionId: string): Observable<any> {
        return this.http.delete(`${this.baseUrl}/session/${sessionId}`);
    }

    checkHealth(): Observable<HealthResponse> {
        return this.http.get<HealthResponse>(`${this.baseUrl}/health`);
    }
}
