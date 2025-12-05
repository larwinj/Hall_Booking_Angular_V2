import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { WalletService, Wallet, WalletTransaction, TransactionType, TransactionStatus } from '../../../core/services/wallet.service';

@Component({
    selector: 'app-wallet',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    template: `
    <div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Header -->
        <div class="mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">My Wallet</h1>
          <p class="text-gray-600">Manage your wallet balance and view transaction history</p>
        </div>

        <!-- Loading State -->
        <div *ngIf="loading" class="flex flex-col items-center justify-center py-16">
          <div class="w-12 h-12 border-4 border-primary-800 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p class="text-gray-600">Loading wallet...</p>
        </div>

        <!-- Error State -->
        <div *ngIf="error && !loading" class="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
          <div class="flex items-center">
            <i class="fas fa-exclamation-circle text-red-500 text-xl mr-3"></i>
            <div>
              <h3 class="text-red-800 font-medium">Error loading wallet</h3>
              <p class="text-red-600 text-sm">{{ error }}</p>
            </div>
          </div>
          <button 
            (click)="loadWalletData()" 
            class="mt-4 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
          >
            Try Again
          </button>
        </div>

        <!-- Main Content -->
        <div *ngIf="!loading && !error" class="space-y-8">
          <!-- Wallet Balance Card -->
          <div class="bg-gradient-to-r from-primary-800 to-primary-900 rounded-2xl shadow-2xl overflow-hidden">
            <div class="p-6 sm:p-8">
              <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div class="flex items-center mb-4 sm:mb-0">
                  <div class="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mr-4">
                    <i class="fas fa-wallet text-white text-2xl"></i>
                  </div>
                  <div>
                    <p class="text-primary-200 text-sm font-medium uppercase tracking-wide">Available Balance</p>
                    <h2 class="text-4xl sm:text-5xl font-bold text-white">₹{{ formatCurrency(wallet?.balance || 0) }}</h2>
                  </div>
                </div>
                <div class="flex flex-col items-start sm:items-end">
                  <div class="flex items-center text-primary-200 text-sm mb-2">
                    <i class="fas fa-shield-alt mr-2"></i>
                    <span>Secure Wallet</span>
                  </div>
                  <div class="text-white/60 text-xs">
                    Last updated: {{ formatDate(wallet?.updated_at) }}
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Wallet Stats Bar -->
            <div class="bg-white/10 px-6 sm:px-8 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div class="text-center">
                <p class="text-primary-200 text-xs uppercase tracking-wide">Total Refunds</p>
                <p class="text-white text-lg font-semibold">₹{{ formatCurrency(totalRefunds) }}</p>
              </div>
              <div class="text-center">
                <p class="text-primary-200 text-xs uppercase tracking-wide">Total Payments</p>
                <p class="text-white text-lg font-semibold">₹{{ formatCurrency(totalPayments) }}</p>
              </div>
              <div class="text-center">
                <p class="text-primary-200 text-xs uppercase tracking-wide">Transactions</p>
                <p class="text-white text-lg font-semibold">{{ transactions.length }}</p>
              </div>
              <div class="text-center">
                <p class="text-primary-200 text-xs uppercase tracking-wide">Status</p>
                <p class="text-green-400 text-lg font-semibold flex items-center justify-center">
                  <i class="fas fa-check-circle mr-1"></i> Active
                </p>
              </div>
            </div>
          </div>

          <!-- Quick Info Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div class="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
              <div class="flex items-center">
                <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mr-4">
                  <i class="fas fa-arrow-down text-green-600 text-lg"></i>
                </div>
                <div>
                  <p class="text-gray-500 text-sm">Total Credits</p>
                  <p class="text-2xl font-bold text-green-600">₹{{ formatCurrency(totalCredits) }}</p>
                </div>
              </div>
            </div>
            
            <div class="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
              <div class="flex items-center">
                <div class="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mr-4">
                  <i class="fas fa-arrow-up text-red-600 text-lg"></i>
                </div>
                <div>
                  <p class="text-gray-500 text-sm">Total Debits</p>
                  <p class="text-2xl font-bold text-red-600">₹{{ formatCurrency(totalDebits) }}</p>
                </div>
              </div>
            </div>
            
            <div class="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow sm:col-span-2 lg:col-span-1">
              <div class="flex items-center">
                <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-4">
                  <i class="fas fa-history text-blue-600 text-lg"></i>
                </div>
                <div>
                  <p class="text-gray-500 text-sm">Recent Activity</p>
                  <p class="text-2xl font-bold text-blue-600">{{ recentTransactionsCount }} txns</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Transaction History -->
          <div class="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
            <div class="px-6 py-5 border-b border-gray-100 bg-gray-50">
              <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div class="flex items-center mb-4 sm:mb-0">
                  <i class="fas fa-exchange-alt text-primary-800 mr-3 text-lg"></i>
                  <h3 class="text-xl font-semibold text-gray-900">Transaction History</h3>
                </div>
                <div class="flex items-center space-x-2">
                  <select 
                    [(ngModel)]="filterType"
                    (change)="applyFilter()"
                    class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="all">All Transactions</option>
                    <option value="refund">Refunds Only</option>
                    <option value="payment">Payments Only</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Empty State -->
            <div *ngIf="filteredTransactions.length === 0" class="px-6 py-16 text-center">
              <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i class="fas fa-receipt text-gray-400 text-3xl"></i>
              </div>
              <h4 class="text-lg font-medium text-gray-900 mb-2">No transactions yet</h4>
              <p class="text-gray-500 max-w-sm mx-auto">
                Your wallet transactions will appear here when you receive refunds from cancelled or rescheduled bookings.
              </p>
            </div>

            <!-- Transaction List -->
            <div *ngIf="filteredTransactions.length > 0" class="divide-y divide-gray-100">
              <div 
                *ngFor="let transaction of filteredTransactions; trackBy: trackTransaction"
                class="px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center min-w-0">
                    <!-- Transaction Icon -->
                    <div 
                      class="w-12 h-12 rounded-xl flex items-center justify-center mr-4 flex-shrink-0"
                      [ngClass]="{
                        'bg-green-100': transaction.amount > 0,
                        'bg-red-100': transaction.amount < 0
                      }"
                    >
                      <i 
                        class="fas text-lg"
                        [ngClass]="{
                          'fa-arrow-down text-green-600': transaction.amount > 0,
                          'fa-arrow-up text-red-600': transaction.amount < 0
                        }"
                      ></i>
                    </div>
                    
                    <!-- Transaction Details -->
                    <div class="min-w-0">
                      <div class="flex items-center flex-wrap gap-2">
                        <p class="text-sm font-medium text-gray-900 truncate">
                          {{ getTransactionTitle(transaction) }}
                        </p>
                        <span 
                          class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                          [ngClass]="getStatusClass(transaction.status)"
                        >
                          {{ transaction.status | titlecase }}
                        </span>
                      </div>
                      <p class="text-sm text-gray-500 truncate mt-1">
                        {{ transaction.description || 'No description' }}
                      </p>
                      <div class="flex items-center text-xs text-gray-400 mt-1">
                        <i class="fas fa-clock mr-1"></i>
                        <span>{{ formatTransactionDate(transaction.created_at) }}</span>
                        <span *ngIf="transaction.booking_id" class="ml-3">
                          <i class="fas fa-ticket-alt mr-1"></i>
                          Booking #{{ transaction.booking_id }}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Amount -->
                  <div class="ml-4 flex-shrink-0 text-right">
                    <p 
                      class="text-lg font-bold"
                      [ngClass]="{
                        'text-green-600': transaction.amount > 0,
                        'text-red-600': transaction.amount < 0
                      }"
                    >
                      {{ transaction.amount > 0 ? '+' : '' }}₹{{ formatCurrency(getAbsValue(transaction.amount)) }}
                    </p>
                    <p class="text-xs text-gray-400 uppercase">
                      {{ getTransactionTypeLabel(transaction.transaction_type) }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Load More -->
            <div *ngIf="hasMoreTransactions" class="px-6 py-4 bg-gray-50 border-t border-gray-100 text-center">
              <button 
                (click)="loadMoreTransactions()"
                class="text-primary-800 hover:text-primary-900 font-medium text-sm"
                [disabled]="loadingMore"
              >
                <span *ngIf="!loadingMore">Load More Transactions</span>
                <span *ngIf="loadingMore">
                  <i class="fas fa-spinner fa-spin mr-2"></i>Loading...
                </span>
              </button>
            </div>
          </div>

          <!-- How It Works Section -->
          <div class="bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-100">
            <h3 class="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <i class="fas fa-info-circle text-primary-800 mr-3"></i>
              How Your Wallet Works
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div class="flex items-start">
                <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                  <i class="fas fa-times-circle text-blue-600"></i>
                </div>
                <div>
                  <h4 class="font-medium text-gray-900 mb-1">Booking Cancellations</h4>
                  <p class="text-sm text-gray-500">
                    When you cancel a booking, the refund amount (based on cancellation policy) is credited to your wallet.
                  </p>
                </div>
              </div>
              <div class="flex items-start">
                <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                  <i class="fas fa-calendar-alt text-purple-600"></i>
                </div>
                <div>
                  <h4 class="font-medium text-gray-900 mb-1">Rescheduling</h4>
                  <p class="text-sm text-gray-500">
                    If you reschedule to a cheaper slot, the difference is added to your wallet. Higher costs are deducted.
                  </p>
                </div>
              </div>
              <div class="flex items-start">
                <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                  <i class="fas fa-shopping-cart text-green-600"></i>
                </div>
                <div>
                  <h4 class="font-medium text-gray-900 mb-1">Use for Bookings</h4>
                  <p class="text-sm text-gray-500">
                    Your wallet balance can be used towards future bookings, making transactions seamless.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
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
