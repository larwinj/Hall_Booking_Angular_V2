import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { BookingService } from '../../../core/services/booking.service';
import { RoomService } from '../../../core/services/room.service';
import { VenueService } from '../../../core/services/venue.service';
import { Booking } from '../../../core/models/booking.model';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-customer-bookings',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, LoadingComponent, ButtonComponent],
  templateUrl:'./bookings.html',
  styles: [`
    @keyframes slide-up {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    .animate-slide-up {
      animation: slide-up 0.3s ease-out;
    }
  `]
})
export class BookingsComponent implements OnInit {
  bookings: Booking[] = [];
  filteredBookings: Booking[] = [];
  loading = false;
  error = '';
  selectedTab: 'all' | 'confirmed' | 'completed' | 'cancelled' | 'pending' = 'all';
  showDetailsModal = false;
  selectedBooking: Booking | null = null;

  // Cancellation modal
  showCancelModal = false;
  bookingToCancel: Booking | null = null;
  cancellationReason = '';
  refundPercentage = 75;
  cancelling = false;

  // Success toast
  showSuccessToast = false;
  lastRefundAmount = 0;

  // Tab configuration with counts
  tabs = [
    { id: 'all' as const, label: 'All Bookings', count: 0 },
    { id: 'confirmed' as const, label: 'Upcoming', count: 0 },
    { id: 'completed' as const, label: 'Completed', count: 0 },
    { id: 'cancelled' as const, label: 'Cancelled', count: 0 }
  ];

  constructor(
    private bookingService: BookingService,
    private roomService: RoomService,
    private venueService: VenueService,
    private router: Router,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.loading = true;
    this.error = '';

    this.bookingService.getMyBookings().subscribe({
      next: (bookings) => {
        this.bookings = bookings.sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        this.updateTabCounts();
        this.filterBookings();
        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading bookings:', err);
        this.error = 'Failed to load bookings. Please try again.';
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  updateTabCounts(): void {
    this.tabs.find(t => t.id === 'all')!.count = this.bookings.length;
    this.tabs.find(t => t.id === 'confirmed')!.count = this.bookings.filter(b => b.status === 'confirmed').length;
    this.tabs.find(t => t.id === 'completed')!.count = this.bookings.filter(b => b.status === 'completed').length;
    this.tabs.find(t => t.id === 'cancelled')!.count = this.bookings.filter(b => b.status === 'cancelled').length;
  }

  selectTab(tabId: typeof this.selectedTab): void {
    this.selectedTab = tabId;
    this.filterBookings();
  }

  filterBookings(): void {
    if (this.selectedTab === 'all') {
      this.filteredBookings = this.bookings;
    } else {
      this.filteredBookings = this.bookings.filter(b => b.status === this.selectedTab);
    }
  }

  getRoomName(booking: Booking): string {
    return booking.room?.name || 'Room #' + booking.room_id;
  }

  getVenueName(booking: Booking): string {
    return booking.room?.venue?.name || 'Venue';
  }

  getAddonName(addonId: number): string {
    // In a real implementation, you'd fetch addon details
    return `Add-on #${addonId}`;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatTime(dateString: string): string {
    // Extract time from ISO string without timezone conversion
    // Backend stores in UTC but represents user's local time
    const date = new Date(dateString);
    const hours = date.getUTCHours();
    const minutes = date.getUTCMinutes();

    // Format as HH:MM in 12-hour format
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');

    return `${displayHours}:${displayMinutes} ${period}`;
  }

  formatDateTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getDuration(booking: Booking): number {
    const start = new Date(booking.start_time);
    const end = new Date(booking.end_time);
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    return Math.round(hours * 10) / 10; // Round to 1 decimal
  }

  canReschedule(booking: Booking): boolean {
    return booking.status === 'confirmed' && !booking.rescheduled &&
      new Date(booking.start_time) > new Date();
  }

  canCancel(booking: Booking): boolean {
    return (booking.status === 'confirmed' || booking.status === 'pending') &&
      new Date(booking.start_time) > new Date();
  }

  viewDetails(booking: Booking): void {
    this.selectedBooking = booking;
    this.showDetailsModal = true;
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedBooking = null;
  }

  rescheduleBooking(booking: Booking): void {
    // TODO: Implement reschedule functionality
    console.log('Reschedule booking:', booking);
    alert('Reschedule feature coming soon!');
  }

  // Cancellation Modal Methods
  openCancelModal(booking: Booking): void {
    this.bookingToCancel = booking;
    this.cancellationReason = '';
    this.calculateRefundPercentage();
    this.showCancelModal = true;
    this.closeDetailsModal();
  }

  closeCancelModal(): void {
    this.showCancelModal = false;
    this.bookingToCancel = null;
    this.cancellationReason = '';
    this.cancelling = false;
  }

  calculateRefundPercentage(): void {
    if (!this.bookingToCancel) return;

    const now = new Date();
    const bookingStart = new Date(this.bookingToCancel.start_time);
    const hoursUntilBooking = (bookingStart.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilBooking > 48) {
      this.refundPercentage = 75;
    } else if (hoursUntilBooking > 24) {
      this.refundPercentage = 50;
    } else {
      this.refundPercentage = 25;
    }
  }

  getHoursUntilBooking(): string {
    if (!this.bookingToCancel) return '';

    const now = new Date();
    const bookingStart = new Date(this.bookingToCancel.start_time);
    const diffMs = bookingStart.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    const remainingHours = diffHours % 24;

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ${remainingHours} hour${remainingHours !== 1 ? 's' : ''}`;
    } else {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
    }
  }

  calculateRefundAmount(): number {
    if (!this.bookingToCancel) return 0;
    return Math.round(this.bookingToCancel.total_cost * (this.refundPercentage / 100) * 100) / 100;
  }

  calculateCancellationFee(): number {
    if (!this.bookingToCancel) return 0;
    return Math.round(this.bookingToCancel.total_cost * ((100 - this.refundPercentage) / 100) * 100) / 100;
  }

  confirmCancelBooking(): void {
    if (!this.bookingToCancel || !this.cancellationReason.trim() || this.cancelling) return;

    this.cancelling = true;
    const refundAmount = this.calculateRefundAmount();

    this.bookingService.cancelBooking(this.bookingToCancel.id!, { reason: this.cancellationReason }).subscribe({
      next: () => {
        this.lastRefundAmount = refundAmount;
        this.closeCancelModal();
        this.showSuccessToast = true;
        this.loadBookings();

        // Hide toast after 5 seconds
        setTimeout(() => {
          this.showSuccessToast = false;
          this.cd.detectChanges();
        }, 5000);

        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Cancel error:', err);
        this.cancelling = false;
        alert('Failed to cancel booking: ' + (err.error?.detail || 'Please try again'));
        this.cd.detectChanges();
      }
    });
  }
}
