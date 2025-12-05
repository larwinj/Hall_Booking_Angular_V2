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
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
        <p class="text-gray-600">View and manage all your venue reservations</p>
      </div>

      <!-- Filter Tabs -->
      <div class="mb-6 border-b border-gray-200">
        <nav class="flex space-x-8" aria-label="Tabs">
          <button
            *ngFor="let tab of tabs"
            (click)="selectTab(tab.id)"
            [class.border-primary-800]="selectedTab === tab.id"
            [class.text-primary-800]="selectedTab === tab.id"
            [class.border-transparent]="selectedTab !== tab.id"
            [class.text-gray-500]="selectedTab !== tab.id"
            class="py-4 px-1 border-b-2 font-medium text-sm hover:text-primary-700 hover:border-primary-300 transition-colors"
          >
            {{ tab.label }}
            <span 
              *ngIf="tab.count !== undefined"
              class="ml-2 py-0.5 px-2.5 rounded-full text-xs font-medium"
              [class.bg-primary-100]="selectedTab === tab.id"
              [class.text-primary-800]="selectedTab === tab.id"
              [class.bg-gray-100]="selectedTab !== tab.id"
              [class.text-gray-600]="selectedTab !== tab.id"
            >
              {{ tab.count }}
            </span>
          </button>
        </nav>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="flex justify-center py-12">
        <app-loading [show]="true" size="lg"></app-loading>
      </div>

      <!-- Error State -->
      <div *ngIf="error && !loading" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg" role="alert">
        <div class="flex">
          <i class="fas fa-exclamation-circle mt-0.5 mr-3"></i>
          <p>{{ error }}</p>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading && !error && filteredBookings.length === 0" class="text-center py-16">
        <i class="fas fa-calendar-times text-gray-400 text-6xl mb-4"></i>
        <h3 class="text-2xl font-medium text-gray-900 mb-2">No bookings found</h3>
        <p class="text-gray-600 mb-6">
          {{ selectedTab === 'all' ? "You haven't made any bookings yet" : 'No ' + selectedTab + ' bookings' }}
        </p>
        <app-button variant="primary" size="lg" routerLink="/customer/venues">
          <i class="fas fa-search mr-2"></i>Browse Venues
        </app-button>
      </div>

      <!-- Bookings List -->
      <div *ngIf="!loading && !error && filteredBookings.length > 0" class="space-y-6">
        <div 
          *ngFor="let booking of filteredBookings"
          class="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden"
        >
          <div class="p-6">
            <!-- Booking Header -->
            <div class="flex flex-col sm:flex-row justify-between items-start mb-4">
              <div class="flex-1">
                <div class="flex items-center mb-2">
                  <h3 class="text-xl font-semibold text-gray-900">
                    {{ getRoomName(booking) }}
                  </h3>
                  <span 
                    class="ml-3 px-3 py-1 rounded-full text-xs font-medium"
                    [class.bg-green-100]="booking.status === 'confirmed'"
                    [class.text-green-800]="booking.status === 'confirmed'"
                    [class.bg-yellow-100]="booking.status === 'pending'"
                    [class.text-yellow-800]="booking.status === 'pending'"
                    [class.bg-gray-100]="booking.status === 'completed'"
                    [class.text-gray-800]="booking.status === 'completed'"
                    [class.bg-red-100]="booking.status === 'cancelled'"
                    [class.text-red-800]="booking.status === 'cancelled'"
                  >
                    <i class="fas mr-1"
                      [class.fa-check-circle]="booking.status === 'confirmed'"
                      [class.fa-clock]="booking.status === 'pending'"
                      [class.fa-check-double]="booking.status === 'completed'"
                      [class.fa-times-circle]="booking.status === 'cancelled'"
                    ></i>
                    {{ booking.status | titlecase }}
                  </span>
                </div>
                <p class="text-gray-600 text-sm">
                  <i class="fas fa-building mr-1"></i>{{ getVenueName(booking) }}
                </p>
                <p class="text-gray-500 text-sm mt-1">
                  Booking Code: <span class="font-medium text-gray-700">{{ booking.booking_code }}</span>
                </p>
              </div>

              <div class="text-right mt-4 sm:mt-0">
                <div class="text-2xl font-bold text-primary-800">₹{{ booking.total_cost }}</div>
                <div class="text-sm text-gray-500">Total Amount</div>
              </div>
            </div>

            <!-- Booking Details -->
            <div class="grid grid-cols-1 md:grid-cols-3  gap-4 py-4 border-t border-b border-gray-200">
              <div class="flex items-center">
                <div class="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
                  <i class="fas fa-calendar text-primary-800"></i>
                </div>
                <div>
                  <div class="text-xs text-gray-500">Date</div>
                  <div class="font-medium text-gray-900">{{ formatDate(booking.start_time) }}</div>
                </div>
              </div>

              <div class="flex items-center">
                <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                  <i class="fas fa-clock text-blue-600"></i>
                </div>
                <div>
                  <div class="text-xs text-gray-500">Time</div>
                  <div class="font-medium text-gray-900">
                    {{ formatTime(booking.start_time) }} - {{ formatTime(booking.end_time) }}
                  </div>
                </div>
              </div>

              <div class="flex items-center">
                <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                  <i class="fas fa-hourglass-half text-green-600"></i>
                </div>
                <div>
                  <div class="text-xs text-gray-500">Duration</div>
                  <div class="font-medium text-gray-900">{{ getDuration(booking) }} hours</div>
                </div>
              </div>
            </div>

            <!-- Customer Info (if available) -->
            <div *ngIf="booking.customers && booking.customers.length > 0" class="mt-4">
              <div class="text-sm text-gray-600">
                <i class="fas fa-user mr-1"></i>
                {{ booking.customers[0].first_name }} {{ booking.customers[0].last_name }}
                • <i class="fas fa-envelope mr-1"></i>{{ booking.customers[0].email }}
                • <i class="fas fa-phone mr-1"></i>{{ booking.customers[0].phone }}
              </div>
            </div>

            <!-- Addons (if any) -->
            <div *ngIf="booking.addons && booking.addons.length > 0" class="mt-4">
              <div class="text-sm font-medium text-gray-700 mb-2">Add-ons:</div>
              <div class="flex flex-wrap gap-2">
                <span 
                  *ngFor="let addon of booking.addons"
                  class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                >
                  {{ getAddonName(addon.addon_id) }} ({{ addon.quantity }}) - ₹{{ addon.subtotal }}
                </span>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex flex-wrap gap-3 mt-6">
              <app-button 
                variant="outline"
                size="sm"
                (click)="viewDetails(booking)"
              >
                <i class="fas fa-eye mr-2"></i>View Details
              </app-button>

              <app-button 
                *ngIf="canReschedule(booking)"
                variant="secondary"
                size="sm"
                (click)="rescheduleBooking(booking)"
              >
                <i class="fas fa-calendar-alt mr-2"></i>Reschedule
              </app-button>

              <app-button 
                *ngIf="canCancel(booking)"
                variant="outline"
                size="sm"
                (click)="openCancelModal(booking)"
                class="!text-red-600 !border-red-600 hover:!bg-red-50"
              >
                <i class="fas fa-times-circle mr-2"></i>Cancel Booking
              </app-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Details Modal -->
    <div 
      *ngIf="showDetailsModal && selectedBooking"
      class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      (click)="closeDetailsModal()"
    >
      <div 
        class="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-screen overflow-y-auto"
        (click)="$event.stopPropagation()"
      >
        <!-- Modal Header -->
        <div class="bg-primary-800 text-white p-6 rounded-t-xl">
          <div class="flex justify-between items-start">
            <div>
              <h2 class="text-2xl font-bold mb-1">Booking Details</h2>
              <p class="text-primary-100">{{ selectedBooking.booking_code }}</p>
            </div>
            <button (click)="closeDetailsModal()" class="text-white hover:text-gray-200 text-2xl">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>

        <!-- Modal Body -->
        <div class="p-6 space-y-6">
          <!-- Room & Venue -->
          <div>
            <h3 class="text-lg font-semibold text-gray-900 mb-3">Venue & Room</h3>
            <div class="bg-gray-50 rounded-lg p-4 space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-600">Room:</span>
                <span class="font-medium">{{ getRoomName(selectedBooking) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Venue:</span>
                <span class="font-medium">{{ getVenueName(selectedBooking) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Status:</span>
                <span 
                  class="px-2 py-1 rounded-full text-xs font-medium"
                  [class.bg-green-100]="selectedBooking.status === 'confirmed'"
                  [class.text-green-800]="selectedBooking.status === 'confirmed'"
                  [class.bg-yellow-100]="selectedBooking.status === 'pending'"
                  [class.text-yellow-800]="selectedBooking.status === 'pending'"
                  [class.bg-gray-100]="selectedBooking.status === 'completed'"
                  [class.text-gray-800]="selectedBooking.status === 'completed'"
                  [class.bg-red-100]="selectedBooking.status === 'cancelled'"
                  [class.text-red-800]="selectedBooking.status === 'cancelled'"
                >
                  {{ selectedBooking.status | titlecase }}
                </span>
              </div>
            </div>
          </div>

          <!-- Booking Schedule -->
          <div>
            <h3 class="text-lg font-semibold text-gray-900 mb-3">Schedule</h3>
            <div class="bg-gray-50 rounded-lg p-4 space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-600">Date:</span>
                <span class="font-medium">{{ formatDate(selectedBooking.start_time) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Start Time:</span>
                <span class="font-medium">{{ formatTime(selectedBooking.start_time) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">End Time:</span>
                <span class="font-medium">{{ formatTime(selectedBooking.end_time) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Duration:</span>
                <span class="font-medium">{{ getDuration(selectedBooking) }} hours</span>
              </div>
            </div>
          </div>

          <!-- Customer Information -->
          <div *ngIf="selectedBooking.customers && selectedBooking.customers.length > 0">
            <h3 class="text-lg font-semibold text-gray-900 mb-3">Customer Information</h3>
            <div class="bg-gray-50 rounded-lg p-4 space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-600">Name:</span>
                <span class="font-medium">
                  {{ selectedBooking.customers[0].first_name }} {{ selectedBooking.customers[0].last_name }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Email:</span>
                <span class="font-medium">{{ selectedBooking.customers[0].email }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Phone:</span>
                <span class="font-medium">{{ selectedBooking.customers[0].phone }}</span>
              </div>
              <div *ngIf="selectedBooking.customers[0].address" class="flex flex-col">
                <span class="text-gray-600 mb-1">Address:</span>
                <span class="font-medium">{{ selectedBooking.customers[0].address }}</span>
              </div>
            </div>
          </div>

          <!-- Add-ons -->
          <div *ngIf="selectedBooking.addons && selectedBooking.addons.length > 0">
            <h3 class="text-lg font-semibold text-gray-900 mb-3">Add-ons</h3>
            <div class="bg-gray-50 rounded-lg p-4">
              <div *ngFor="let addon of selectedBooking.addons" class="flex justify-between py-2 border-b last:border-b-0 border-gray-200">
                <div>
                  <span class="font-medium">{{ getAddonName(addon.addon_id) }}</span>
                  <span class="text-sm text-gray-600 ml-2">(Qty: {{ addon.quantity }})</span>
                </div>
                <span class="font-semibold">₹{{ addon.subtotal }}</span>
              </div>
            </div>
          </div>

          <!-- Cost Breakdown -->
          <div>
            <h3 class="text-lg font-semibold text-gray-900 mb-3">Payment Details</h3>
            <div class="bg-primary-50 border border-primary-200 rounded-lg p-4">
              <div class="flex justify-between items-center">
                <span class="text-xl font-semibold text-gray-900">Total Amount</span>
                <span class="text-3xl font-bold text-primary-800">₹{{ selectedBooking.total_cost }}</span>
              </div>
            </div>
          </div>

          <!-- Timestamps -->
          <div class="text-xs text-gray-500 border-t pt-4">
            <div>Booked on: {{ formatDateTime(selectedBooking.created_at) }}</div>
            <div *ngIf="selectedBooking.updated_at !== selectedBooking.created_at">
              Last updated: {{ formatDateTime(selectedBooking.updated_at) }}
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="bg-gray-50 px-6 py-4 rounded-b-xl flex justify-end space-x-3">
          <app-button variant="outline" size="md" (click)="closeDetailsModal()">
            Close
          </app-button>
          <app-button 
            *ngIf="canCancel(selectedBooking)"
            variant="outline"
            size="md"
            (click)="openCancelModal(selectedBooking)"
            class="!text-red-600 !border-red-600 hover:!bg-red-50"
          >
            <i class="fas fa-times-circle mr-2"></i>Cancel Booking
          </app-button>
        </div>
      </div>
    </div>

    <!-- Cancellation Modal -->
    <div 
      *ngIf="showCancelModal && bookingToCancel"
      class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto"
      (click)="closeCancelModal()"
    >
      <div 
        class="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-lg my-4 sm:my-0 flex flex-col max-h-[calc(100vh-2rem)] sm:max-h-[90vh]"
        (click)="$event.stopPropagation()"
      >
        <!-- Modal Header - Sticky -->
        <div class="bg-gradient-to-r from-red-600 to-red-700 text-white p-4 sm:p-5 rounded-t-xl sm:rounded-t-2xl flex-shrink-0">
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <div class="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-lg sm:rounded-xl flex items-center justify-center mr-3 sm:mr-4">
                <i class="fas fa-exclamation-triangle text-lg sm:text-2xl"></i>
              </div>
              <div>
                <h2 class="text-lg sm:text-xl font-bold">Cancel Booking</h2>
                <p class="text-red-100 text-xs sm:text-sm">{{ bookingToCancel.booking_code }}</p>
              </div>
            </div>
            <button (click)="closeCancelModal()" class="text-white/80 hover:text-white text-lg sm:text-xl transition-colors p-1">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>

        <!-- Modal Body - Scrollable -->
        <div class="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          <!-- Booking Summary - Compact -->
          <div class="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-200">
            <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Booking Summary</h3>
            <div class="space-y-1.5 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-600">Room:</span>
                <span class="font-medium text-gray-900 text-right">{{ getRoomName(bookingToCancel) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Date:</span>
                <span class="font-medium text-gray-900">{{ formatDate(bookingToCancel.start_time) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Time:</span>
                <span class="font-medium text-gray-900">{{ formatTime(bookingToCancel.start_time) }} - {{ formatTime(bookingToCancel.end_time) }}</span>
              </div>
              <div class="flex justify-between pt-2 border-t border-gray-200">
                <span class="text-gray-700 font-medium">Amount Paid:</span>
                <span class="font-bold text-primary-800">₹{{ bookingToCancel.total_cost }}</span>
              </div>
            </div>
          </div>

          <!-- Cancellation Policy - Compact -->
          <div class="bg-amber-50 border border-amber-200 rounded-lg p-3 sm:p-4">
            <div class="flex items-start">
              <i class="fas fa-info-circle text-amber-600 mt-0.5 mr-2 sm:mr-3 flex-shrink-0"></i>
              <div class="flex-1 min-w-0">
                <h3 class="text-xs sm:text-sm font-semibold text-amber-800 mb-2">Cancellation Policy</h3>
                <ul class="text-xs sm:text-sm text-amber-700 space-y-1.5">
                  <li class="flex items-center">
                    <span class="inline-block w-2 h-2 bg-green-500 rounded-full mr-2 flex-shrink-0"></span>
                    <span>&gt;48 hrs: <span class="text-green-700 font-semibold">75% refund</span></span>
                  </li>
                  <li class="flex items-center">
                    <span class="inline-block w-2 h-2 bg-yellow-500 rounded-full mr-2 flex-shrink-0"></span>
                    <span>24-48 hrs: <span class="text-yellow-700 font-semibold">50% refund</span></span>
                  </li>
                  <li class="flex items-center">
                    <span class="inline-block w-2 h-2 bg-red-500 rounded-full mr-2 flex-shrink-0"></span>
                    <span>&lt;24 hrs: <span class="text-red-700 font-semibold">25% refund</span></span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- Refund Calculation - Compact -->
          <div class="bg-gradient-to-br from-primary-50 to-blue-50 rounded-lg p-3 sm:p-4 border border-primary-200">
            <h3 class="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">Your Refund</h3>
            
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center">
                <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center mr-2 sm:mr-3"
                  [class.bg-green-100]="refundPercentage === 75"
                  [class.bg-yellow-100]="refundPercentage === 50"
                  [class.bg-red-100]="refundPercentage === 25"
                >
                  <i class="fas fa-clock text-sm sm:text-base"
                    [class.text-green-600]="refundPercentage === 75"
                    [class.text-yellow-600]="refundPercentage === 50"
                    [class.text-red-600]="refundPercentage === 25"
                  ></i>
                </div>
                <div>
                  <p class="text-xs text-gray-600">Time left</p>
                  <p class="font-semibold text-gray-900 text-sm">{{ getHoursUntilBooking() }}</p>
                </div>
              </div>
              <div class="text-right">
                <p class="text-xs text-gray-600">Refund Rate</p>
                <p class="text-xl sm:text-2xl font-bold"
                  [class.text-green-600]="refundPercentage === 75"
                  [class.text-yellow-600]="refundPercentage === 50"
                  [class.text-red-600]="refundPercentage === 25"
                >{{ refundPercentage }}%</p>
              </div>
            </div>

            <div class="border-t border-primary-200 pt-3 space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-600">Original:</span>
                <span class="font-medium">₹{{ bookingToCancel.total_cost }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Fee ({{ 100 - refundPercentage }}%):</span>
                <span class="font-medium text-red-600">- ₹{{ calculateCancellationFee() }}</span>
              </div>
              <div class="flex justify-between items-center pt-2 border-t border-primary-200">
                <span class="font-semibold text-gray-900">Refund:</span>
                <span class="text-xl sm:text-2xl font-bold text-green-600">₹{{ calculateRefundAmount() }}</span>
              </div>
            </div>

            <p class="text-xs text-gray-500 mt-3">
              <i class="fas fa-wallet mr-1"></i>
              Credited to your wallet instantly
            </p>
          </div>

          <!-- Cancellation Reason - Compact -->
          <div>
            <label class="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
              Reason for Cancellation <span class="text-red-500">*</span>
            </label>
            <textarea
              [(ngModel)]="cancellationReason"
              rows="2"
              class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none transition-colors"
              placeholder="Please provide a reason..."
            ></textarea>
          </div>

          <!-- Warning - Compact -->
          <div class="bg-red-50 border border-red-200 rounded-lg p-3">
            <div class="flex items-start">
              <i class="fas fa-exclamation-triangle text-red-500 mt-0.5 mr-2 flex-shrink-0 text-sm"></i>
              <p class="text-xs sm:text-sm text-red-700">
                <strong>Warning:</strong> This action cannot be undone.
              </p>
            </div>
          </div>
        </div>

        <!-- Modal Footer - Sticky -->
        <div class="bg-gray-50 px-4 sm:px-5 py-3 sm:py-4 rounded-b-xl sm:rounded-b-2xl flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 flex-shrink-0 border-t border-gray-200">
          <button 
            (click)="closeCancelModal()"
            class="w-full sm:w-auto px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium text-sm"
          >
            Keep Booking
          </button>
          <button 
            (click)="confirmCancelBooking()"
            [disabled]="!cancellationReason.trim() || cancelling"
            class="w-full sm:w-auto px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center text-sm"
          >
            <i *ngIf="cancelling" class="fas fa-spinner fa-spin mr-2"></i>
            <i *ngIf="!cancelling" class="fas fa-times-circle mr-2"></i>
            {{ cancelling ? 'Cancelling...' : 'Confirm Cancel' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Success Toast -->
    <div 
      *ngIf="showSuccessToast"
      class="fixed bottom-6 right-6 bg-green-600 text-white px-6 py-4 rounded-xl shadow-2xl z-50 flex items-center animate-slide-up"
    >
      <div class="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mr-4">
        <i class="fas fa-check text-xl"></i>
      </div>
      <div>
        <p class="font-semibold">Booking Cancelled Successfully</p>
        <p class="text-green-100 text-sm">₹{{ lastRefundAmount }} has been credited to your wallet</p>
      </div>
    </div>
  `,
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
