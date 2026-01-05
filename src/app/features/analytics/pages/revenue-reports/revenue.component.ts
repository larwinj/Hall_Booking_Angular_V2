import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RevenueService } from '../../../../core/services/revenue.service';
import { Booking, BookingService } from '../../../bookings/services/booking.service';
import { VenueService, Room } from '../../../../core/services/venue.service';
import { AuthService } from '../../../auth/services/auth.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { User } from '../../../../core/models/user.model';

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
  templateUrl: './revenue.html',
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
    return '₹' + value.toFixed(2);
  }
}
