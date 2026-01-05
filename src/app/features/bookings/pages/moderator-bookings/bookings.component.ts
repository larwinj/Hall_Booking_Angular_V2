import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Booking, BookingService } from '../../../bookings/services/booking.service';
import { VenueService, Room } from '../../../../core/services/venue.service';
import { AuthService } from '../../../auth/services/auth.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { User } from '../../../../core/models/user.model';

@Component({
  selector: 'app-moderator-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ButtonComponent],
  templateUrl: './booking.html',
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
    return '₹' + value.toFixed(2);
  }
}
