import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  template: `
    <div class="p-6">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p class="text-gray-600">Manage the entire VenueVista platform</p>
      </div>

      <!-- Admin Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-10 h-10 bg-blue-500 rounded-md flex items-center justify-center">
                <i class="fas fa-users text-white"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Users</p>
              <p class="text-3xl font-semibold text-gray-900">1,247</p>
              <p class="text-xs text-green-600">+12% from last month</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-10 h-10 bg-green-500 rounded-md flex items-center justify-center">
                <i class="fas fa-building text-white"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Venues</p>
              <p class="text-3xl font-semibold text-gray-900">89</p>
              <p class="text-xs text-green-600">+8% from last month</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-10 h-10 bg-yellow-500 rounded-md flex items-center justify-center">
                <i class="fas fa-calendar text-white"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Bookings</p>
              <p class="text-3xl font-semibold text-gray-900">3,456</p>
              <p class="text-xs text-green-600">+23% from last month</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-10 h-10 bg-purple-500 rounded-md flex items-center justify-center">
                <i class="fas fa-dollar-sign text-white"></i>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Revenue</p>
              <p class="text-3xl font-semibold text-gray-900">$89,432</p>
              <p class="text-xs text-green-600">+18% from last month</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">User Management</h3>
          <p class="text-gray-600 mb-4">Manage customers and venue owners</p>
          <app-button variant="primary" size="sm">View Users</app-button>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Venue Oversight</h3>
          <p class="text-gray-600 mb-4">Monitor all venues and approvals</p>
          <app-button variant="secondary" size="sm">View Venues</app-button>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">System Reports</h3>
          <p class="text-gray-600 mb-4">Generate analytics and reports</p>
          <app-button variant="outline" size="sm">View Reports</app-button>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="bg-white rounded-lg shadow">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-semibold text-gray-900">Recent System Activity</h2>
        </div>
        <div class="p-6">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-900">New venue owner registered</p>
                <p class="text-xs text-gray-500">2 minutes ago</p>
              </div>
              <span class="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">New</span>
            </div>
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-900">Venue "Grand Ballroom" approved</p>
                <p class="text-xs text-gray-500">15 minutes ago</p>
              </div>
              <span class="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">Approved</span>
            </div>
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-900">Large booking completed</p>
                <p class="text-xs text-gray-500">1 hour ago</p>
              </div>
              <span class="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full">Revenue</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  constructor() {}

  ngOnInit(): void {
    // TODO: Load admin dashboard data
  }
}