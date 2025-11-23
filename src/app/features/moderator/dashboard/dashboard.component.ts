import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-moderator-dashboard',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  template: `
    <div class="p-6 bg-gradient-to-br from-orange-50 to-yellow-50 min-h-screen">
      <div class="mb-8">
        <div class="bg-gradient-to-r from-orange-600 to-yellow-500 rounded-xl p-6 text-white">
          <h1 class="text-3xl font-bold mb-2">Venue Manager Dashboard</h1>
          <p class="text-orange-100">Manage your venues, track bookings, and grow your business</p>
        </div>
      </div>

      <!-- Moderator Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-orange-500 hover:shadow-xl transition-shadow">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <i class="fas fa-building text-white text-lg"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">My Venues</p>
              <p class="text-3xl font-bold text-gray-900">5</p>
              <p class="text-xs text-orange-600 font-medium">All active</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-yellow-500 hover:shadow-xl transition-shadow">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg flex items-center justify-center">
                <i class="fas fa-calendar-check text-white text-lg"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">This Month's Bookings</p>
              <p class="text-3xl font-bold text-gray-900">42</p>
              <p class="text-xs text-green-600 font-medium">+15% from last month</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-amber-500 hover:shadow-xl transition-shadow">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg flex items-center justify-center">
                <i class="fas fa-dollar-sign text-white text-lg"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Monthly Revenue</p>
              <p class="text-3xl font-bold text-gray-900">$12,840</p>
              <p class="text-xs text-green-600 font-medium">+22% from last month</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-orange-400 hover:shadow-xl transition-shadow">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-gradient-to-r from-orange-400 to-orange-500 rounded-lg flex items-center justify-center">
                <i class="fas fa-star text-white text-lg"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Average Rating</p>
              <p class="text-3xl font-bold text-gray-900">4.8</p>
              <p class="text-xs text-orange-600 font-medium">Excellent</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border-l-4 border-orange-500">
          <div class="flex items-center mb-4">
            <div class="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
              <i class="fas fa-building text-orange-600"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-900">Venue Management</h3>
          </div>
          <p class="text-gray-600 mb-4">Add new venues or edit existing ones</p>
          <div class="space-y-2">
            <app-button variant="primary" size="sm" [fullWidth]="true">Add New Venue</app-button>
            <app-button variant="outline" size="sm" [fullWidth]="true">Manage Venues</app-button>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border-l-4 border-yellow-500">
          <div class="flex items-center mb-4">
            <div class="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
              <i class="fas fa-calendar-alt text-yellow-600"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-900">Booking Overview</h3>
          </div>
          <p class="text-gray-600 mb-4">View and manage all venue bookings</p>
          <div class="space-y-2">
            <app-button variant="secondary" size="sm" [fullWidth]="true">View All Bookings</app-button>
            <app-button variant="outline" size="sm" [fullWidth]="true">Pending Requests</app-button>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border-l-4 border-amber-500">
          <div class="flex items-center mb-4">
            <div class="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center mr-3">
              <i class="fas fa-chart-line text-amber-600"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-900">Analytics & Reports</h3>
          </div>
          <p class="text-gray-600 mb-4">Track performance and revenue</p>
          <div class="space-y-2">
            <app-button variant="outline" size="sm" [fullWidth]="true">View Analytics</app-button>
            <app-button variant="outline" size="sm" [fullWidth]="true">Revenue Report</app-button>
          </div>
        </div>
      </div>

      <!-- Recent Bookings -->
      <div class="bg-white rounded-xl shadow-lg overflow-hidden">
        <div class="px-6 py-4 bg-gradient-to-r from-orange-600 to-yellow-500 border-b border-orange-200">
          <h2 class="text-lg font-bold text-white">Recent Bookings</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Venue</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">John Smith</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Grand Ballroom</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Dec 15, 2024</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$2,500</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Confirmed</span>
                </td>
              </tr>
              <tr>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Emily Johnson</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Classic Hall</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Dec 20, 2024</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$1,800</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Pending</span>
                </td>
              </tr>
              <tr>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Michael Brown</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Conference Room A</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Nov 28, 2024</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$900</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">Completed</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  constructor() {}

  ngOnInit(): void {
    // TODO: Load moderator dashboard data
  }
}