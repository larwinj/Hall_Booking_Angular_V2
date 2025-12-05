import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { BookingService, Booking } from '../../../core/services/booking.service';
import { VenueService, Room } from '../../../core/services/venue.service';
import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-moderator-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ButtonComponent],
  template: `
    <div class="p-6 bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen">
      <!-- Header -->
      <div class="mb-8 flex justify-between items-end">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">Venue Bookings</h1>
          <p class="text-gray-600 mt-1">Manage all bookings for your venues</p>
        </div>
        <button 
          (click)="loadBookings()" 
          class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          [disabled]="isLoading">
          <i class="fas fa-sync-alt" [class.fa-spin]="isLoading"></i>
          Refresh
        </button>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-8">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Filter by Status</label>
            <select 
              [(ngModel)]="filterStatus"
              (change)="applyFilter()"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Sort By</label>
            <select 
              [(ngModel)]="sortBy"
              (change)="applyFilter()"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Revenue</option>
              <option value="lowest">Lowest Revenue</option>
            </select>
          </div>
          <div class="md:col-span-2 flex items-end gap-2">
            <app-button 
              variant="primary" 
              [fullWidth]="true"
              (click)="exportBookings()">
              <i class="fas fa-download mr-2"></i> Export
            </app-button>
            <app-button 
              variant="outline" 
              [fullWidth]="true"
              (click)="resetFilters()">
              Reset
            </app-button>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-blue-500">
          <p class="text-gray-600 text-sm">Total Bookings</p>
          <p class="text-3xl font-bold text-blue-600">{{ bookings.length }}</p>
        </div>
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-green-500">
          <p class="text-gray-600 text-sm">Confirmed</p>
          <p class="text-3xl font-bold text-green-600">{{ getCountByStatus('confirmed') }}</p>
        </div>
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-yellow-500">
          <p class="text-gray-600 text-sm">Pending</p>
          <p class="text-3xl font-bold text-yellow-600">{{ getCountByStatus('pending') }}</p>
        </div>
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-purple-500">
          <p class="text-gray-600 text-sm">Total Revenue</p>
            <p class="text-3xl font-bold text-purple-600">{{ formatCurrency(getTotalRevenue()) }}</p>
        </div>
      </div>

      <!-- Bookings Table -->
      <div class="bg-white rounded-xl shadow-lg overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200" *ngIf="filteredBookings.length > 0; else noBookings">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room ID</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-in</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-out</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let booking of filteredBookings" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{{ booking.id }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ booking.room_id }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ booking.start_time | date: 'MMM dd, HH:mm' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ booking.end_time | date: 'MMM dd, HH:mm' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ getBookingDuration(booking) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{{ formatCurrency(booking.total_cost) }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [ngClass]="getStatusClass(booking.status)" class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full">
                    {{ booking.status | uppercase }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <button 
                    (click)="viewDetails(booking)"
                    class="text-purple-600 hover:text-purple-900 font-semibold"
                  >
                    View
                  </button>
                  <button 
                    *ngIf="booking.status === 'pending'"
                    (click)="completeBooking(booking.id!)"
                    class="text-green-600 hover:text-green-900 font-semibold"
                  >
                    Complete
                  </button>
                  <button 
                    *ngIf="booking.status !== 'cancelled'"
                    (click)="cancelBooking(booking.id!)"
                    class="text-red-600 hover:text-red-900 font-semibold"
                  >
                    Cancel
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <ng-template #noBookings>
            <div class="text-center py-12 text-gray-500">
              <i class="fas fa-inbox text-5xl mb-4"></i>
              <p class="text-lg">No bookings found</p>
              <p class="text-sm mt-1">Bookings will appear here once customers make reservations</p>
            </div>
          </ng-template>
        </div>
      </div>

      <!-- Details Modal -->
      <div *ngIf="showDetailsModal && selectedBooking" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div class="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white flex justify-between items-center sticky top-0">
            <h3 class="text-xl font-bold">Booking Details #{{ selectedBooking.id }}</h3>
            <button (click)="closeDetailsModal()" class="text-2xl">&times;</button>
          </div>
          <div class="p-6 space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-gray-600 text-sm">Room ID</p>
                <p class="font-semibold">{{ selectedBooking.room_id }}</p>
              </div>
              <div>
                <p class="text-gray-600 text-sm">Status</p>
                <p [ngClass]="getStatusClass(selectedBooking.status)" class="font-semibold inline-block px-2 py-1 rounded">
                  {{ selectedBooking.status | uppercase }}
                </p>
              </div>
              <div>
                <p class="text-gray-600 text-sm">Check-in</p>
                <p class="font-semibold">{{ selectedBooking.start_time | date: 'MMM dd, yyyy HH:mm' }}</p>
              </div>
              <div>
                <p class="text-gray-600 text-sm">Check-out</p>
                <p class="font-semibold">{{ selectedBooking.end_time | date: 'MMM dd, yyyy HH:mm' }}</p>
              </div>
              <div>
                <p class="text-gray-600 text-sm">Duration</p>
                <p class="font-semibold">{{ getBookingDuration(selectedBooking) }}</p>
              </div>
              <div>
                <p class="text-gray-600 text-sm">Total Cost</p>
                <p class="font-semibold text-green-600">{{ formatCurrency(selectedBooking.total_cost) }}</p>
              </div>
            </div>

            <div *ngIf="selectedBooking.addons && selectedBooking.addons.length > 0" class="pt-4 border-t">
              <p class="font-semibold mb-2">Add-ons</p>
              <div class="space-y-2">
                <div *ngFor="let addon of selectedBooking.addons" class="flex justify-between text-sm">
                  <span>{{ addon.addon_id }} x {{ addon.quantity }}</span>
                  <span>{{ formatCurrency(addon.subtotal) }}</span>
                </div>
              </div>
            </div>

            <div class="pt-4 flex gap-3">
              <app-button 
                variant="primary" 
                [fullWidth]="true"
                (click)="downloadBookingReport()">
                <i class="fas fa-download mr-2"></i> Download Report
              </app-button>
              <app-button 
                variant="outline" 
                [fullWidth]="true"
                (click)="closeDetailsModal()">
                Close
              </app-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="isLoading" class="text-center py-8">
        <p class="text-gray-500">Loading bookings...</p>
      </div>
    </div>
  `,
  styleUrls: []
})
export class BookingsComponent implements OnInit {
  bookings: Booking[] = [];
  filteredBookings: Booking[] = [];
  rooms: Room[] = [];
  filterStatus = '';
  sortBy = 'newest';
  isLoading = true;
  showDetailsModal = false;
  selectedBooking: Booking | null = null;
  currentUser: User | null = null;

  constructor(
    private bookingService: BookingService,
    private venueService: VenueService,
    private authService: AuthService,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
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
                // Backend already filters for moderator's venue
                this.bookings = data;
                this.applyFilter();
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

  applyFilter(): void {
    let filtered = [...this.bookings];

    if (this.filterStatus) {
      filtered = filtered.filter(b => b.status === this.filterStatus);
    }

    switch (this.sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
        break;
      case 'highest':
        filtered.sort((a, b) => b.total_cost - a.total_cost);
        break;
      case 'lowest':
        filtered.sort((a, b) => a.total_cost - b.total_cost);
        break;
    }

    this.filteredBookings = filtered;
    this.cd.detectChanges();
  }

  resetFilters(): void {
    this.filterStatus = '';
    this.sortBy = 'newest';
    this.applyFilter();
  }

  getCountByStatus(status: string): number {
    return this.bookings.filter(b => b.status === status).length;
  }

  getTotalRevenue(): number {
    return this.bookings.reduce((sum, b) => sum + b.total_cost, 0);
  }

  getBookingDuration(booking: Booking): string {
    const start = new Date(booking.start_time).getTime();
    const end = new Date(booking.end_time).getTime();
    const hours = (end - start) / (1000 * 60 * 60);
    return `${hours.toFixed(1)}h`;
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

  viewDetails(booking: Booking): void {
    this.selectedBooking = booking;
    this.showDetailsModal = true;
    this.cd.detectChanges();
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedBooking = null;
    this.cd.detectChanges();
  }

  completeBooking(bookingId: number): void {
    this.bookingService.completeBooking(bookingId).subscribe({
      next: () => {
        this.loadBookings();
        alert('Booking marked as completed!');
      },
      error: (err: any) => {
        console.error('Error completing booking:', err);
        alert('Failed to complete booking');
      }
    });
  }

  cancelBooking(bookingId: number): void {
    if (confirm('Are you sure you want to cancel this booking?')) {
      this.bookingService.cancelBooking(bookingId, { reason: 'Cancelled by moderator' }).subscribe({
        next: () => {
          this.loadBookings();
          alert('Booking cancelled successfully!');
        },
        error: (err: any) => {
          console.error('Error cancelling booking:', err);
          alert('Failed to cancel booking');
        }
      });
    }
  }

  downloadBookingReport(): void {
    if (this.selectedBooking) {
      alert('Report download feature will be available soon!');
      // this.revenueService.downloadBookingReport(this.selectedBooking.id!).subscribe(
      //   (blob) => {
      //     const url = window.URL.createObjectURL(blob);
      //     const a = document.createElement('a');
      //     a.href = url;
      //     a.download = `booking-${this.selectedBooking!.id}.pdf`;
      //     a.click();
      //   },
      //   error => console.error('Error downloading report:', error)
      // );
    }
  }

  exportBookings(): void {
    const csv = this.convertToCSV(this.filteredBookings);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bookings-export.csv';
    a.click();
  }

  private convertToCSV(bookings: Booking[]): string {
    const headers = ['ID', 'Room ID', 'Check-in', 'Check-out', 'Duration', 'Revenue', 'Status'];
    const rows = bookings.map(b => [
      b.id,
      b.room_id,
      new Date(b.start_time).toLocaleString(),
      new Date(b.end_time).toLocaleString(),
      this.getBookingDuration(b),
      b.total_cost,
      b.status
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.join(',') + '\n';
    });
    return csv;
  }

  formatCurrency(value: number): string {
    return '$' + value.toFixed(2);
  }
}
