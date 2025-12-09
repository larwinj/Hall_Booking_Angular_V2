import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Wallet {
    id: number;
    user_id: number;
    balance: number;
    created_at: string;
    updated_at: string;
}

export enum TransactionType {
    REFUND = 'refund',
    PAYMENT = 'payment',
    ADJUSTMENT = 'adjustment'
}

export enum TransactionStatus {
    COMPLETED = 'completed',
    PENDING = 'pending',
    FAILED = 'failed'
}

export interface WalletTransaction {
    id: number;
    wallet_id: number;
    booking_id?: number;
    amount: number;
    transaction_type: TransactionType;
    status: TransactionStatus;
    description?: string;
    created_at: string;
}

export interface WalletWithTransactions extends Wallet {
    transactions: WalletTransaction[];
}

@Injectable({
    providedIn: 'root'
})
export class WalletService {
    private readonly API_BASE_URL = 'http://127.0.0.1:8000';

    constructor(private http: HttpClient) { }

    /**
     * Get current wallet balance
     * [GET] /wallet/balance
     */
    getWalletBalance(): Observable<Wallet> {
        return this.http.get<Wallet>(`${this.API_BASE_URL}/wallet/balance`);
    }

    /**
     * Get wallet transactions with pagination
     * [GET] /wallet/transactions
     */
    getWalletTransactions(skip: number = 0, limit: number = 100): Observable<WalletTransaction[]> {
        let params = new HttpParams()
            .set('skip', skip.toString())
            .set('limit', limit.toString());

        return this.http.get<WalletTransaction[]>(`${this.API_BASE_URL}/wallet/transactions`, { params });
    }

    /**
     * Get wallet details with recent transactions
     * [GET] /wallet/details
     */
    getWalletDetails(): Observable<WalletWithTransactions> {
        return this.http.get<WalletWithTransactions>(`${this.API_BASE_URL}/wallet/details`);
    }

    /**
     * Process wallet payment for booking
     * [POST] /wallet/pay
     */
    processWalletPayment(amount: number, description: string): Observable<WalletTransaction> {
        return this.http.post<WalletTransaction>(`${this.API_BASE_URL}/wallet/pay`, {
            amount,
            description
        });
    }
}
