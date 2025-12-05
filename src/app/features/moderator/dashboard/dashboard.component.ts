import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { VenueService, Venue, Room } from '../../../core/services/venue.service';
import { BookingService, Booking } from '../../../core/services/booking.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-moderator-dashboard',
  standalone: true,
  imports: [CommonModule, ButtonComponent, RouterModule],
  template: `
    <div class="p-6 bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen">
      <!-- Header -->
      <div class="mb-8">
        <div class="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-white flex justify-between items-center">
          <div>
            <h1 class="text-3xl font-bold mb-2">Moderator Dashboard</h1>
            <p class="text-purple-100">Welcome, {{ userEmail }}. Manage your venues, bookings, and revenue</p>
          </div>
          <button 
            (click)="loadDashboardData()" 
            class="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
            [disabled]="isLoading">
            <i class="fas fa-sync-alt" [class.fa-spin]="isLoading"></i>
            Refresh
          </button>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-purple-500 hover:shadow-xl transition-shadow">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                <i class="fas fa-building text-white text-lg"></i>
              </div>
            </div>
            <div class="ml-4 flex-1">
              <p class="text-sm font-medium text-gray-600">My Venues</p>
              <p class="text-3xl font-bold text-gray-900">{{ venues.length }}</p>
            </div>
          </div>
          <a routerLink="/moderator/venues" class="text-purple-600 text-sm font-semibold mt-2 hover:text-purple-800">Manage →</a>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-blue-500 hover:shadow-xl transition-shadow">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <i class="fas fa-calendar-check text-white text-lg"></i>
              </div>
            </div>
            <div class="ml-4 flex-1">
              <p class="text-sm font-medium text-gray-600">Total Bookings</p>
              <p class="text-3xl font-bold text-gray-900">{{ totalBookings }}</p>
            </div>
          </div>
          <a routerLink="/moderator/bookings" class="text-blue-600 text-sm font-semibold mt-2 hover:text-blue-800">View →</a>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-green-500 hover:shadow-xl transition-shadow">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                <i class="fas fa-dollar-sign text-white text-lg"></i>
              </div>
            </div>
            <div class="ml-4 flex-1">
              <p class="text-sm font-medium text-gray-600">Total Revenue</p>
            <p class="text-3xl font-bold text-gray-900">{{ formatCurrency(totalRevenue) }}</p>
            </div>
          </div>
          <a routerLink="/moderator/revenue" class="text-green-600 text-sm font-semibold mt-2 hover:text-green-800">Details →</a>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-orange-500 hover:shadow-xl transition-shadow">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <i class="fas fa-chart-bar text-white text-lg"></i>
              </div>
            </div>
            <div class="ml-4 flex-1">
              <p class="text-sm font-medium text-gray-600">Pending Bookings</p>
              <p class="text-3xl font-bold text-gray-900">{{ pendingBookings }}</p>
            </div>
          </div>
          <a routerLink="/moderator/bookings" class="text-orange-600 text-sm font-semibold mt-2 hover:text-orange-800">Check →</a>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border-l-4 border-purple-500">
          <div class="flex items-center mb-4">
            <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
              <i class="fas fa-home text-purple-600"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-900">My Venues</h3>
          </div>
          <p class="text-gray-600 mb-4">Manage your venue details, rooms, and settings</p>
          <app-button variant="primary" size="sm" [fullWidth]="true" routerLink="/moderator/venues">Go to Venues</app-button>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border-l-4 border-blue-500">
          <div class="flex items-center mb-4">
            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <i class="fas fa-list-check text-blue-600"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-900">Venue Bookings</h3>
          </div>
          <p class="text-gray-600 mb-4">View all bookings for your venues</p>
          <app-button variant="secondary" size="sm" [fullWidth]="true" routerLink="/moderator/bookings">View Bookings</app-button>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border-l-4 border-green-500">
          <div class="flex items-center mb-4">
            <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
              <i class="fas fa-money-bill-wave text-green-600"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-900">Revenue Reports</h3>
          </div>
          <p class="text-gray-600 mb-4">Track your earnings and revenue trends</p>
          <app-button variant="outline" size="sm" [fullWidth]="true" routerLink="/moderator/revenue">View Reports</app-button>
        </div>
      </div>

      <!-- Additional Actions -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border-l-4 border-orange-500">
          <div class="flex items-center mb-4">
            <div class="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
              <i class="fas fa-chart-line text-orange-600"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-900">Analytics</h3>
          </div>
          <p class="text-gray-600 mb-4">View detailed performance metrics</p>
          <app-button variant="outline" size="sm" [fullWidth]="true" routerLink="/moderator/analytics">View Analytics</app-button>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border-l-4 border-indigo-500">
          <div class="flex items-center mb-4">
            <div class="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center mr-3">
              <i class="fas fa-door-open text-indigo-600"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-900">Rooms & Setup</h3>
          </div>
          <p class="text-gray-600 mb-4">Create and manage rooms and add-ons</p>
          <app-button variant="outline" size="sm" [fullWidth]="true" routerLink="/moderator/venues">Manage Rooms</app-button>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border-l-4 border-pink-500">
          <div class="flex items-center mb-4">
            <div class="w-8 h-8 bg-pink-100 rounded-lg flex items-center justify-center mr-3">
              <i class="fas fa-user-cog text-pink-600"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-900">Settings</h3>
          </div>
          <p class="text-gray-600 mb-4">Manage your profile and preferences</p>
          <app-button variant="outline" size="sm" [fullWidth]="true" routerLink="/moderator/settings">Go to Settings</app-button>
        </div>
      </div>

      <!-- Recent Bookings -->
      <div class="bg-white rounded-xl shadow-lg overflow-hidden">
        <div class="px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 border-b border-gray-200">
          <h2 class="text-lg font-bold text-white">Recent Bookings</h2>
        </div>
        <div class="overflow-x-auto" *ngIf="recentBookings.length > 0; else noBookings">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let booking of recentBookings.slice(0, 5)">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">#{{ booking.id }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ booking.start_time | date: 'MMM dd, yyyy' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ getBookingDuration(booking) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{{ formatCurrency(booking.total_cost) }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [ngClass]="getStatusClass(booking.status)" class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full">
                    {{ booking.status | uppercase }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ng-template #noBookings>
          <div class="px-6 py-8 text-center text-gray-500">
            <i class="fas fa-inbox text-4xl mb-4"></i>
            <p class="mt-2">No bookings yet. Your bookings will appear here.</p>
          </div>
        </ng-template>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="bg-white rounded-xl shadow-lg p-8 text-center">
        <p class="text-gray-500">Loading dashboard...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="error" class="bg-red-50 border border-red-200 rounded-xl shadow-lg p-6">
        <p class="text-red-700">{{ error }}</p>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard.component.scss']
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
    return '$' + value.toFixed(2);
  }
}