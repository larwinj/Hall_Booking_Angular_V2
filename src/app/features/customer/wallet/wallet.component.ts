import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { WalletService, Wallet, WalletTransaction, TransactionType, TransactionStatus } from '../../../core/services/wallet.service';

@Component({
    selector: 'app-wallet',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './wallet.html',
    styles: [`
    :host {
      display: block;
    }
  `]
})
export class WalletComponent implements OnInit {
    wallet: Wallet | null = null;
    transactions: WalletTransaction[] = [];
    filteredTransactions: WalletTransaction[] = [];
    loading = true;
    loadingMore = false;
    error: string | null = null;
    filterType = 'all';

    // Pagination
    currentPage = 0;
    pageSize = 20;
    hasMoreTransactions = false;

    constructor(private walletService: WalletService) { }

    ngOnInit(): void {
        this.loadWalletData();
    }

    loadWalletData(): void {
        this.loading = true;
        this.error = null;

        // Load wallet balance
        this.walletService.getWalletBalance().subscribe({
            next: (wallet) => {
                this.wallet = wallet;
                this.loadTransactions();
            },
            error: (err) => {
                console.error('Error loading wallet:', err);
                this.error = err.error?.detail || 'Failed to load wallet data. Please try again.';
                this.loading = false;
            }
        });
    }

    loadTransactions(): void {
        this.walletService.getWalletTransactions(0, this.pageSize).subscribe({
            next: (transactions) => {
                this.transactions = transactions;
                this.applyFilter();
                this.hasMoreTransactions = transactions.length === this.pageSize;
                this.loading = false;
            },
            error: (err) => {
                console.error('Error loading transactions:', err);
                this.error = err.error?.detail || 'Failed to load transactions.';
                this.loading = false;
            }
        });
    }

    loadMoreTransactions(): void {
        if (this.loadingMore) return;

        this.loadingMore = true;
        this.currentPage++;
        const skip = this.currentPage * this.pageSize;

        this.walletService.getWalletTransactions(skip, this.pageSize).subscribe({
            next: (newTransactions) => {
                this.transactions = [...this.transactions, ...newTransactions];
                this.applyFilter();
                this.hasMoreTransactions = newTransactions.length === this.pageSize;
                this.loadingMore = false;
            },
            error: (err) => {
                console.error('Error loading more transactions:', err);
                this.loadingMore = false;
            }
        });
    }

    applyFilter(): void {
        if (this.filterType === 'all') {
            this.filteredTransactions = [...this.transactions];
        } else {
            this.filteredTransactions = this.transactions.filter(
                t => t.transaction_type === this.filterType
            );
        }
    }

    // Computed properties
    get totalRefunds(): number {
        return this.transactions
            .filter(t => t.transaction_type === TransactionType.REFUND)
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    }

    get totalPayments(): number {
        return this.transactions
            .filter(t => t.transaction_type === TransactionType.PAYMENT)
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    }

    get totalCredits(): number {
        return this.transactions
            .filter(t => t.amount > 0)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    get totalDebits(): number {
        return this.transactions
            .filter(t => t.amount < 0)
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    }

    get recentTransactionsCount(): number {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return this.transactions.filter(t => new Date(t.created_at) > thirtyDaysAgo).length;
    }

    // Helper method to get absolute value
    getAbsValue(value: number): number {
        return Math.abs(value);
    }

    // Formatting helpers
    formatCurrency(amount: number): string {
        return amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    formatDate(dateStr: string | undefined): string {
        if (!dateStr) return 'N/A';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    formatTransactionDate(dateStr: string): string {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            if (diffHours === 0) {
                const diffMins = Math.floor(diffMs / (1000 * 60));
                return diffMins <= 1 ? 'Just now' : `${diffMins} minutes ago`;
            }
            return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else {
            return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        }
    }

    getTransactionTitle(transaction: WalletTransaction): string {
        switch (transaction.transaction_type) {
            case TransactionType.REFUND:
                return 'Booking Refund';
            case TransactionType.PAYMENT:
                return 'Booking Payment';
            case TransactionType.ADJUSTMENT:
                return 'Wallet Adjustment';
            default:
                return 'Transaction';
        }
    }

    getTransactionTypeLabel(type: TransactionType): string {
        switch (type) {
            case TransactionType.REFUND:
                return 'Refund';
            case TransactionType.PAYMENT:
                return 'Payment';
            case TransactionType.ADJUSTMENT:
                return 'Adjustment';
            default:
                return type;
        }
    }

    getStatusClass(status: TransactionStatus): string {
        switch (status) {
            case TransactionStatus.COMPLETED:
                return 'bg-green-100 text-green-800';
            case TransactionStatus.PENDING:
                return 'bg-yellow-100 text-yellow-800';
            case TransactionStatus.FAILED:
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    }

    trackTransaction(index: number, transaction: WalletTransaction): number {
        return transaction.id;
    }
}
