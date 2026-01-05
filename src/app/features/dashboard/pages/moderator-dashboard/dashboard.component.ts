import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';
import { VenueService, Venue, Room } from '../../../../core/services/venue.service';
import { Booking, BookingService } from '../../../bookings/services/booking.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { User } from '../../../../core/models/user.model';

@Component({
  selector: 'app-moderator-dashboard',
  standalone: true,
  imports: [CommonModule, ButtonComponent, RouterModule],
  templateUrl: './dashboard.html',
  // styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  venues: Venue[] = [];
  rooms: Room[] = [];
  totalBookings = 0;
  pendingBookings = 0;
  totalRevenue = 0;
  recentBookings: Booking[] = [];
  userEmail = '';
  isLoading = true;
  error = '';
  currentUser: User | null = null;

  constructor(
    private venueService: VenueService,
    private bookingService: BookingService,
    private authService: AuthService,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    this.error = '';
    this.cd.detectChanges();

    // Get current user
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.userEmail = user.email;

        if (user.assigned_venue_id) {
          // Load venue details
          this.venueService.getVenue(user.assigned_venue_id).subscribe({
            next: (venue) => {
              this.venues = [venue];
              this.cd.detectChanges();
            },
            error: (err) => console.error('Error loading venue:', err)
          });

          // Load rooms
          this.venueService.getRoomsByVenue(user.assigned_venue_id).subscribe({
            next: (allRooms) => {
              this.rooms = allRooms;
              this.cd.detectChanges();
            },
            error: (err) => console.error('Error loading rooms:', err)
          });

          // Load bookings (backend filters for moderator's venue)
          this.bookingService.getAllBookings().subscribe({
            next: (bookings) => {
              this.recentBookings = bookings.sort((a, b) =>
                new Date(b.start_time).getTime() - new Date(a.start_time).getTime()
              );
              this.totalBookings = bookings.length;
              this.pendingBookings = bookings.filter(b => b.status === 'pending').length;
              this.totalRevenue = bookings.reduce((sum, b) => sum + (b.total_cost || 0), 0);
              this.isLoading = false;
              this.cd.detectChanges();
            },
            error: (err) => {
              console.error('Error loading bookings:', err);
              this.error = 'Failed to load dashboard data';
              this.isLoading = false;
              this.cd.detectChanges();
            }
          });
        } else {
          this.error = 'No venue assigned to your account';
          this.isLoading = false;
          this.cd.detectChanges();
        }
      } else {
        this.isLoading = false;
        this.cd.detectChanges();
      }
    });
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

  formatCurrency(value: number): string {
    return '₹' + value.toFixed(2);
  }
}
