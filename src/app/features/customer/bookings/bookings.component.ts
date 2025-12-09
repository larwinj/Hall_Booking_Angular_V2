import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';

import { BookingService } from '../../../core/services/booking.service';
import { RoomService } from '../../../core/services/room.service';
import { VenueService } from '../../../core/services/venue.service';
import { Booking } from '../../../core/models/booking.model';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

import { loadBookings, refreshBookings } from '../../../core/store/bookings/booking.actions';
import { selectAllBookings, selectBookingsLoading, selectBookingsError, selectBookingsLoaded } from '../../../core/store/bookings/booking.selectors';

@Component({
  selector: 'app-customer-bookings',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, LoadingComponent, ButtonComponent],
  templateUrl: './bookings.html',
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
  error: string | null = '';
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

  // Review modal
  showReviewModal = false;
  bookingToReview: Booking | null = null;
  reviewRating = 0;
  reviewComment = '';
  submittingReview = false;
  hoverRating = 0;
  isEditingReview = false;
  loadingReview = false;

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
    private cd: ChangeDetectorRef,
    private store: Store
  ) { }

  ngOnInit(): void {
    // Check if data is already loaded before fetching
    this.store.select(selectBookingsLoaded).subscribe(loaded => {
      if (!loaded) {
        // Only dispatch if data hasn't been loaded yet
        this.store.dispatch(loadBookings());
      }
    });

    // Subscribe to bookings from store
    this.store.select(selectAllBookings).subscribe(bookings => {
      this.bookings = [...bookings].sort((a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      this.updateTabCounts();
      this.filterBookings();
      this.cd.detectChanges();
    });

    // Subscribe to loading state
    this.store.select(selectBookingsLoading).subscribe(loading => {
      this.loading = loading;
      this.cd.detectChanges();
    });

    // Subscribe to error state
    this.store.select(selectBookingsError).subscribe(error => {
      this.error = error;
      this.cd.detectChanges();
    });
  }

  loadBookings(): void {
    // Force reload - useful for refresh button or after mutations
    this.store.dispatch(loadBookings());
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
    // Try different possible data structures
    if (booking.room?.venue?.name) {
      return booking.room.venue.name;
    }
    if (booking.room?.venue_name) {
      return booking.room.venue_name;
    }
    return 'Venue';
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

  canReview(booking: Booking): boolean {
    return booking.status === 'completed';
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

  // Review Modal Methods
  openReviewModal(booking: Booking): void {
    this.bookingToReview = booking;
    this.reviewRating = 0;
    this.reviewComment = '';
    this.hoverRating = 0;
    this.isEditingReview = false;
    this.loadingReview = true;
    this.showReviewModal = true;
    this.cd.detectChanges();

    // Check if review already exists for this booking
    this.bookingService.getReviewByBooking(booking.id).subscribe({
      next: (review) => {
        if (review) {
          this.isEditingReview = true;
          this.reviewRating = review.rating;
          this.reviewComment = review.comment || '';
        }
        this.loadingReview = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading review:', err);
        this.loadingReview = false;
        this.cd.detectChanges();
      }
    });
  }

  closeReviewModal(): void {
    this.showReviewModal = false;
    this.bookingToReview = null;
    this.reviewRating = 0;
    this.reviewComment = '';
    this.hoverRating = 0;
    this.submittingReview = false;
    this.isEditingReview = false;
    this.loadingReview = false;
  }

  setRating(stars: number): void {
    this.reviewRating = stars;
  }

  setHoverRating(stars: number): void {
    this.hoverRating = stars;
  }

  getStarClass(star: number): string {
    const rating = this.hoverRating || this.reviewRating;
    if (star <= rating) {
      return 'text-yellow-400';
    }
    return 'text-gray-300';
  }

  submitReview(): void {
    if (!this.bookingToReview || this.reviewRating === 0 || this.submittingReview) return;

    this.submittingReview = true;

    this.bookingService.submitReview(
      this.bookingToReview.id,
      this.bookingToReview.room_id,
      this.reviewRating,
      this.reviewComment.trim() || undefined
    ).subscribe({
      next: () => {
        this.closeReviewModal();
        this.showSuccessToast = true;
        this.lastRefundAmount = 0; // Using this as a flag for review success

        // Show custom message for review
        setTimeout(() => {
          this.showSuccessToast = false;
          this.cd.detectChanges();
        }, 5000);

        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Review error:', err);
        this.submittingReview = false;
        alert('Failed to submit review: ' + (err.error?.detail || 'Please try again'));
        this.cd.detectChanges();
      }
    });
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
        this.store.dispatch(refreshBookings()); // Force refresh to get updated data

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

