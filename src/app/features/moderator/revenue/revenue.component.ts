import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RevenueService } from '../../../core/services/revenue.service';
import { BookingService, Booking } from '../../../core/services/booking.service';
import { VenueService, Room } from '../../../core/services/venue.service';
import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { User } from '../../../core/models/user.model';

interface RevenueStats {
  totalRevenue: number;
  completedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  averageValue: number;
}

@Component({
  selector: 'app-revenue',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ButtonComponent],
  template: `
    <div class="p-6 bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Revenue Reports</h1>
        <p class="text-gray-600 mt-1">Track your earnings and financial performance</p>
      </div>

      <!-- Date Range Selector -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Start Date</label>
            <input 
              type="month" 
              [(ngModel)]="startDate"
              (change)="loadRevenueData()"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">End Date</label>
            <input 
              type="month" 
              [(ngModel)]="endDate"
              (change)="loadRevenueData()"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
          </div>
          <div class="flex items-end gap-2">
            <app-button 
              variant="primary" 
              [fullWidth]="true"
              (click)="exportRevenueReport()">
              <i class="fas fa-download mr-2"></i> Export
            </app-button>
            <app-button 
              variant="outline" 
              [fullWidth]="true"
              (click)="resetDates()">
              Reset
            </app-button>
          </div>
        </div>
      </div>

      <!-- Revenue Stats -->
      <div class="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-green-500">
          <p class="text-gray-600 text-sm">Total Revenue</p>
          <p class="text-3xl font-bold text-green-600">{{ formatCurrency(revenueStats.totalRevenue) }}</p>
        </div>
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-blue-500">
          <p class="text-gray-600 text-sm">Completed</p>
          <p class="text-3xl font-bold text-blue-600">{{ revenueStats.completedBookings }}</p>
          <p class="text-xs text-gray-500 mt-1">bookings</p>
        </div>
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-yellow-500">
          <p class="text-gray-600 text-sm">Pending</p>
          <p class="text-3xl font-bold text-yellow-600">{{ revenueStats.pendingBookings }}</p>
          <p class="text-xs text-gray-500 mt-1">bookings</p>
        </div>
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-red-500">
          <p class="text-gray-600 text-sm">Cancelled</p>
          <p class="text-3xl font-bold text-red-600">{{ revenueStats.cancelledBookings }}</p>
          <p class="text-xs text-gray-500 mt-1">bookings</p>
        </div>
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-purple-500">
          <p class="text-gray-600 text-sm">Average Value</p>
          <p class="text-3xl font-bold text-purple-600">{{ formatCurrency(revenueStats.averageValue) }}</p>
          <p class="text-xs text-gray-500 mt-1">per booking</p>
        </div>
      </div>

      <!-- Revenue by Status -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <!-- Status Breakdown -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-bold text-gray-900 mb-4">Revenue by Status</h3>
          <div class="space-y-3">
            <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
              <span class="font-medium">Confirmed</span>
              <span class="text-2xl font-bold text-green-600">$ {{ formatCurrency(getRevenueByStatus('confirmed')) }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <span class="font-medium">Completed</span>
              <span class="text-2xl font-bold text-blue-600">$ {{ formatCurrency(getRevenueByStatus('completed')) }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
              <span class="font-medium">Pending</span>
              <span class="text-2xl font-bold text-yellow-600">$ {{ formatCurrency(getRevenueByStatus('pending')) }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-red-50 rounded-lg border-l-4 border-red-500">
              <span class="font-medium">Cancelled</span>
              <span class="text-2xl font-bold text-red-600">$ {{ formatCurrency(getRevenueByStatus('cancelled')) }}</span>
            </div>
          </div>
        </div>

        <!-- Revenue Share -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-bold text-gray-900 mb-4">Revenue Share %</h3>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-gray-600">Confirmed</span>
              <div class="flex-1 mx-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div class="h-full bg-green-500" [style.width.%]="getRevenuePercentage('confirmed')"></div>
              </div>
              <span class="text-sm font-bold">{{ getRevenuePercentage('confirmed').toFixed(0) }}%</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-gray-600">Completed</span>
              <div class="flex-1 mx-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div class="h-full bg-blue-500" [style.width.%]="getRevenuePercentage('completed')"></div>
              </div>
              <span class="text-sm font-bold">{{ getRevenuePercentage('completed').toFixed(0) }}%</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-gray-600">Pending</span>
              <div class="flex-1 mx-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div class="h-full bg-yellow-500" [style.width.%]="getRevenuePercentage('pending')"></div>
              </div>
              <span class="text-sm font-bold">{{ getRevenuePercentage('pending').toFixed(0) }}%</span>
            </div>
          </div>
        </div>

        <!-- Top Days -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-bold text-gray-900 mb-4">Top Revenue Days</h3>
          <div class="space-y-2">
            <div *ngFor="let day of getTopRevenueDays()" class="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
              <span class="text-sm font-medium">{{ day.date | date: 'MMM dd' }}</span>
              <span class="font-bold text-green-600">$ {{ formatCurrency(day.amount) }}</span>
            </div>
            <div *ngIf="getTopRevenueDays().length === 0" class="text-center py-4 text-gray-500">
              No data available
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Transactions -->
      <div class="bg-white rounded-xl shadow-lg overflow-hidden">
        <div class="px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 border-b border-gray-200">
          <h2 class="text-lg font-bold text-white">Recent Bookings & Revenue</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200" *ngIf="bookings.length > 0; else noBookings">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let booking of bookings.slice(0, 10)" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{{ booking.id }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ booking.start_time | date: 'MMM dd, yyyy' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">{{ formatCurrency(booking.total_cost) }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [ngClass]="getStatusClass(booking.status)" class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full">
                    {{ booking.status | uppercase }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <ng-template #noBookings>
            <div class="text-center py-12 text-gray-500">
              <i class="fas fa-inbox text-5xl mb-4"></i>
              <p class="text-lg">No bookings found</p>
            </div>
          </ng-template>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="isLoading" class="text-center py-8">
        <p class="text-gray-500">Loading revenue data...</p>
      </div>
    </div>
  `,
  styleUrls: []
})
export class RevenueComponent implements OnInit {
  bookings: Booking[] = [];
  rooms: Room[] = [];
  revenueStats: RevenueStats = {
    totalRevenue: 0,
    completedBookings: 0,
    pendingBookings: 0,
    cancelledBookings: 0,
    averageValue: 0
  };
  startDate = this.getFirstDayOfMonth();
  endDate = this.getCurrentMonth();
  isLoading = false;
  currentUser: User | null = null;

  constructor(
    private revenueService: RevenueService,
    private bookingService: BookingService,
    private venueService: VenueService,
    private authService: AuthService,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadRevenueData();
  }

  loadRevenueData(): void {
    this.isLoading = true;
    this.cd.detectChanges();

    // Get current user
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user && user.assigned_venue_id) {
        // Load rooms for moderator's assigned venue
        this.venueService.getRoomsByVenue(user.assigned_venue_id).subscribe({
          next: (rooms) => {
            this.rooms = rooms;

            // Load all bookings
            this.bookingService.getAllBookings().subscribe({
              next: (data) => {
                // Filter bookings to only those for rooms in this moderator's venue
                this.bookings = data
                  .filter(b => this.rooms.some(r => r.id === b.room_id))
                  .sort((a, b) =>
                    new Date(b.start_time).getTime() - new Date(a.start_time).getTime()
                  );
                this.calculateStats();
                this.isLoading = false;
                this.cd.detectChanges();
              },
              error: (err) => {
                console.error('Error loading bookings:', err);
                this.isLoading = false;
                this.cd.detectChanges();
              }
            });
          },
          error: (err) => {
            console.error('Error loading rooms:', err);
            this.isLoading = false;
            this.cd.detectChanges();
          }
        });
      } else {
        this.isLoading = false;
        this.cd.detectChanges();
      }
    });
  }

  calculateStats(): void {
    this.revenueStats = {
      totalRevenue: this.bookings.reduce((sum, b) => sum + b.total_cost, 0),
      completedBookings: this.bookings.filter(b => b.status === 'completed').length,
      pendingBookings: this.bookings.filter(b => b.status === 'pending').length,
      cancelledBookings: this.bookings.filter(b => b.status === 'cancelled').length,
      averageValue: this.bookings.length > 0 ?
        this.bookings.reduce((sum, b) => sum + b.total_cost, 0) / this.bookings.length : 0
    };
  }

  getRevenueByStatus(status: string): number {
    return this.bookings
      .filter(b => b.status === status)
      .reduce((sum, b) => sum + b.total_cost, 0);
  }

  getRevenuePercentage(status: string): number {
    const revenue = this.getRevenueByStatus(status);
    return this.revenueStats.totalRevenue > 0 ?
      (revenue / this.revenueStats.totalRevenue) * 100 : 0;
  }

  getTopRevenueDays(): any[] {
    const dayMap = new Map<string, number>();
    this.bookings.forEach(b => {
      const date = new Date(b.start_time).toDateString();
      dayMap.set(date, (dayMap.get(date) || 0) + b.total_cost);
    });

    return Array.from(dayMap.entries())
      .map(([date, amount]) => ({ date: new Date(date), amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'confirmed': 'bg-green-100 text-green-800',
      'pending': 'bg-yellow-100 text-yellow-800',
      'cancelled': 'bg-red-100 text-red-800',
      'completed': 'bg-blue-100 text-blue-800'
    };
    return statusClasses[status] || 'bg-gray-100 text-gray-800';
  }

  exportRevenueReport(): void {
    const csv = this.convertToCSV(this.bookings);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'revenue-report.csv';
    a.click();
  }

  private convertToCSV(bookings: Booking[]): string {
    const headers = ['ID', 'Check-in', 'Revenue', 'Status'];
    let csv = headers.join(',') + '\n';
    bookings.forEach(b => {
      csv += [b.id, new Date(b.start_time).toLocaleString(), b.total_cost, b.status].join(',') + '\n';
    });
    return csv;
  }

  resetDates(): void {
    this.startDate = this.getFirstDayOfMonth();
    this.endDate = this.getCurrentMonth();
    this.loadRevenueData();
  }

  private getFirstDayOfMonth(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-01`;
  }

  private getCurrentMonth(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  formatCurrency(value: number): string {
    return '$' + value.toFixed(2);
  }
}
