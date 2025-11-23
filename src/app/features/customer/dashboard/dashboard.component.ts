import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonComponent, LoadingComponent],
  template: `
    <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <!-- Welcome Section -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {{ currentUser?.firstName }}!
        </h1>
        <p class="text-gray-600">
          Manage your bookings and discover new venues for your events.
        </p>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-primary-800">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <i class="fas fa-search text-3xl text-primary-800"></i>
            </div>
            <div class="ml-4">
              <h3 class="text-lg font-medium text-gray-900">Find Venues</h3>
              <p class="text-sm text-gray-600">Search and explore available venues</p>
            </div>
          </div>
          <div class="mt-4">
            <app-button 
              variant="primary" 
              size="sm"
              (click)="navigateToVenues()"
            >
              Browse Venues
            </app-button>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <i class="fas fa-calendar-check text-3xl text-green-500"></i>
            </div>
            <div class="ml-4">
              <h3 class="text-lg font-medium text-gray-900">My Bookings</h3>
              <p class="text-sm text-gray-600">View and manage your reservations</p>
            </div>
          </div>
          <div class="mt-4">
            <app-button 
              variant="secondary" 
              size="sm"
              (click)="navigateToBookings()"
            >
              View Bookings
            </app-button>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <i class="fas fa-user text-3xl text-blue-500"></i>
            </div>
            <div class="ml-4">
              <h3 class="text-lg font-medium text-gray-900">Profile</h3>
              <p class="text-sm text-gray-600">Update your account information</p>
            </div>
          </div>
          <div class="mt-4">
            <app-button 
              variant="outline" 
              size="sm"
              (click)="navigateToProfile()"
            >
              Edit Profile
            </app-button>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="bg-white rounded-lg shadow-md p-6">
        <h2 class="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
        
        <div class="space-y-4">
          <!-- Placeholder for recent bookings -->
          <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <i class="fas fa-building text-gray-400"></i>
              </div>
              <div class="ml-3">
                <p class="text-sm font-medium text-gray-900">Grand Hall Booking</p>
                <p class="text-xs text-gray-500">Booked for December 15, 2024</p>
              </div>
            </div>
            <div class="text-sm text-green-600 font-medium">Confirmed</div>
          </div>

          <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <i class="fas fa-building text-gray-400"></i>
              </div>
              <div class="ml-3">
                <p class="text-sm font-medium text-gray-900">Classic Hall Booking</p>
                <p class="text-xs text-gray-500">Booked for November 28, 2024</p>
              </div>
            </div>
            <div class="text-sm text-yellow-600 font-medium">Pending</div>
          </div>

          <div class="text-center py-8">
            <p class="text-gray-500 text-sm">Loading your recent activity...</p>
            <app-loading [show]="true" size="sm"></app-loading>
          </div>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                <i class="fas fa-calendar text-white text-sm"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Bookings</p>
              <p class="text-2xl font-semibold text-gray-900">12</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                <i class="fas fa-check text-white text-sm"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Completed</p>
              <p class="text-2xl font-semibold text-gray-900">8</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                <i class="fas fa-clock text-white text-sm"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Upcoming</p>
              <p class="text-2xl font-semibold text-gray-900">3</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-red-500 rounded-md flex items-center justify-center">
                <i class="fas fa-times text-white text-sm"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Cancelled</p>
              <p class="text-2xl font-semibold text-gray-900">1</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: any = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    // TODO: Load dashboard data from services
  }

  navigateToVenues(): void {
    this.router.navigate(['/customer/venues']);
  }

  navigateToBookings(): void {
    this.router.navigate(['/customer/bookings']);
  }

  navigateToProfile(): void {
    this.router.navigate(['/profile']);
  }
}