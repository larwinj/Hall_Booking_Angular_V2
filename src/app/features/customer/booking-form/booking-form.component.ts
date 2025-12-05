import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';

import { RoomService } from '../../../core/services/room.service';
import { BookingService } from '../../../core/services/booking.service';
import { AuthService } from '../../../core/services/auth.service';
import { Room, Addon } from '../../../core/models/room.model';
import { BookingFormData } from '../../../core/models/booking.model';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

interface Step {
  number: number;
  title: string;
  completed: boolean;
}

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LoadingComponent, ButtonComponent],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-4xl mx-auto">
        <!-- Header -->
        <div class="mb-8 text-center">
          <h1 class="text-4xl font-bold text-gray-900 mb-2">Complete Your Booking</h1>
          <p class="text-gray-600">Fill in the details to reserve your venue</p>
        </div>

        <!-- Loading State -->
        <div *ngIf="loading" class="flex justify-center py-20">
          <app-loading [show]="true" size="lg"></app-loading>
        </div>

        <!-- Error State -->
        <div *ngIf="error && !loading" class="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6">
          <div class="flex items-center">
            <i class="fas fa-exclamation-circle mr-3 text-xl"></i>
            <div>
              <p class="font-medium">Error</p>
              <p class="text-sm">{{ error }}</p>
            </div>
          </div>
          <app-button variant="outline" size="sm" class="mt-4" (click)="goToVenues()">
            <i class="fas fa-arrow-left mr-2"></i>Back to Venues
          </app-button>
        </div>

        <!-- Main Form -->
        <div *ngIf="!loading && !error && selectedRoom" class="bg-white rounded-2xl shadow-xl overflow-hidden">
          <!-- Progress Steps -->
          <div class="bg-primary-800 px-8 py-6">
            <div class="flex justify-between items-center">
              <div *ngFor="let step of steps" class="flex flex-col items-center flex-1">
                <div 
                  class="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300"
                  [class.bg-white]="currentStep >= step.number"
                  [class.text-primary-800]="currentStep >= step.number"
                  [class.bg-primary-600]="currentStep < step.number"
                  [class.text-white]="currentStep < step.number"
                >
                  <i *ngIf="step.completed" class="fas fa-check"></i>
                  <span *ngIf="!step.completed">{{ step.number }}</span>
                </div>
                <span 
                  class="text-xs mt-2 font-medium"
                  [class.text-white]="currentStep >= step.number"
                  [class.text-primary-300]="currentStep < step.number"
                >
                  {{ step.title }}
                </span>
              </div>
            </div>
          </div>

          <!-- Form Steps -->
          <form [formGroup]="bookingForm" (ngSubmit)="onSubmit()" class="p-8">
            <!-- Step 1: Date & Time -->
            <div *ngIf="currentStep === 1" class="space-y-6 animate-fadeIn">
              <h2 class="text-2xl font-bold text-gray-900 mb-6"><i class="fas fa-calendar-alt mr-3 text-primary-600"></i>Select Date & Time</h2>
              
              <!-- Room Info Card -->
              <div class="bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl p-6 border border-primary-200">
                <div class="flex items-start">
                  <div class="flex-shrink-0">
                    <i class="fas fa-door-open text-3xl text-primary-600"></i>
                  </div>
                  <div class="ml-4 flex-1">
                    <h3 class="text-lg font-semibold text-gray-900">{{ selectedRoom.name }}</h3>
                    <p class="text-gray-600 text-sm mt-1">Capacity: {{ selectedRoom.capacity }} people</p>
                    <p class="text-2xl font-bold text-primary-800 mt-2">₹{{ selectedRoom.rate_per_hour }}/hour</p>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    <i class="fas fa-calendar mr-2 text-primary-600"></i>Date
                  </label>
                  <input
                    type="date"
                    formControlName="date"
                    [min]="minDate"
                    (change)="checkAvailability()"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    [class.border-red-500]="bookingForm.get('date')?.invalid && bookingForm.get('date')?.touched"
                  />
                  <p *ngIf="bookingForm.get('date')?.invalid && bookingForm.get('date')?.touched" class="text-red-600 text-sm mt-1">
                    Please select a date
                  </p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    <i class="fas fa-clock mr-2 text-primary-600"></i>Check-in Time
                  </label>
                  <select
                    formControlName="checkInTime"
                    (change)="checkAvailability()"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    [class.border-red-500]="bookingForm.get('checkInTime')?.invalid && bookingForm.get('checkInTime')?.touched"
                  >
                    <option value="">Select time</option>
                    <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
                  </select>
                  <p *ngIf="bookingForm.get('checkInTime')?.invalid && bookingForm.get('checkInTime')?.touched" class="text-red-600 text-sm mt-1">
                    Please select check-in time
                  </p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    <i class="fas fa-clock mr-2 text-primary-600"></i>Check-out Time
                  </label>
                  <select
                    formControlName="checkOutTime"
                    (change)="checkAvailability()"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    [class.border-red-500]="bookingForm.get('checkOutTime')?.invalid && bookingForm.get('checkOutTime')?.touched"
                  >
                    <option value="">Select time</option>
                    <option *ngFor="let time of timeSlots" [value]="time">{{ time }}</option>
                  </select>
                  <p *ngIf="bookingForm.get('checkOutTime')?.invalid && bookingForm.get('checkOutTime')?.touched" class="text-red-600 text-sm mt-1">
                    Please select check-out time
                  </p>
                </div>

                <div class="flex items-center">
                  <div class="bg-green-50 border border-green-200 rounded-lg p-4 w-full">
                    <p class="text-sm text-gray-600">Duration</p>
                    <p class="text-2xl font-bold text-green-700">{{ duration }} hours</p>
                    <p class="text-lg font-semibold text-gray-900 mt-2">₹{{ estimatedCost }}</p>
                  </div>
                </div>
              </div>

              <!-- Availability Check Status -->
              <div *ngIf="checkingAvailability" class="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center">
                <i class="fas fa-spinner fa-spin text-blue-600 mr-3"></i>
                <span class="text-blue-800">Checking availability...</span>
              </div>

              <!-- Availability Error (Collision Detected) -->
              <div *ngIf="availabilityError && !checkingAvailability" class="bg-red-50 border border-red-300 rounded-lg p-4">
                <div class="flex items-start">
                  <i class="fas fa-exclamation-triangle text-red-600 text-xl mr-3 mt-0.5"></i>
                  <div class="flex-1">
                    <p class="font-semibold text-red-800 mb-1">Booking Conflict</p>
                    <p class="text-red-700 text-sm">{{ availabilityError }}</p>
                    <p class="text-red-600 text-xs mt-2">Please select a different date or time.</p>
                  </div>
                </div>
              </div>

              <!-- Availability Success -->
              <div *ngIf="availabilityChecked && !availabilityError && !checkingAvailability" class="bg-green-50 border border-green-300 rounded-lg p-4">
                <div class="flex items-center">
                  <i class="fas fa-check-circle text-green-600 text-xl mr-3"></i>
                  <span class="text-green-800 font-medium">Room is available for your selected time!</span>
                </div>
              </div>
            </div>

            <!-- Step 2: Personal Information -->
            <div *ngIf="currentStep === 2" class="space-y-6 animate-fadeIn">
              <h2 class="text-2xl font-bold text-gray-900 mb-6"><i class="fas fa-user mr-3 text-primary-600"></i>Personal Information</h2>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                  <input
                    type="text"
                    formControlName="firstName"
                    placeholder="Enter first name"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    [class.border-red-500]="bookingForm.get('firstName')?.invalid && bookingForm.get('firstName')?.touched"
                  />
                  <p *ngIf="bookingForm.get('firstName')?.invalid && bookingForm.get('firstName')?.touched" class="text-red-600 text-sm mt-1">
                    First name is required (min 2 characters)
                  </p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                  <input
                    type="text"
                    formControlName="lastName"
                    placeholder="Enter last name"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    [class.border-red-500]="bookingForm.get('lastName')?.invalid && bookingForm.get('lastName')?.touched"
                  />
                  <p *ngIf="bookingForm.get('lastName')?.invalid && bookingForm.get('lastName')?.touched" class="text-red-600 text-sm mt-1">
                    Last name is required (min 2 characters)
                  </p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    formControlName="email"
                    placeholder="your@email.com"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    [class.border-red-500]="bookingForm.get('email')?.invalid && bookingForm.get('email')?.touched"
                  />
                  <p *ngIf="bookingForm.get('email')?.invalid && bookingForm.get('email')?.touched" class="text-red-600 text-sm mt-1">
                    Valid email is required
                  </p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="tel"
                    formControlName="phone"
                    placeholder="10-digit phone number"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    [class.border-red-500]="bookingForm.get('phone')?.invalid && bookingForm.get('phone')?.touched"
                  />
                  <p *ngIf="bookingForm.get('phone')?.invalid && bookingForm.get('phone')?.touched" class="text-red-600 text-sm mt-1">
                    10-digit phone number required
                  </p>
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <textarea
                  formControlName="address"
                  rows="3"
                  placeholder="Enter your full address"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  [class.border-red-500]="bookingForm.get('address')?.invalid && bookingForm.get('address')?.touched"
                ></textarea>
                <p *ngIf="bookingForm.get('address')?.invalid && bookingForm.get('address')?.touched" class="text-red-600 text-sm mt-1">
                  Address is required (min 10 characters)
                </p>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Purpose of Booking</label>
                <textarea
                  formControlName="purpose"
                  rows="3"
                  placeholder="Describe the purpose of your booking"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  [class.border-red-500]="bookingForm.get('purpose')?.invalid && bookingForm.get('purpose')?.touched"
                ></textarea>
                <p *ngIf="bookingForm.get('purpose')?.invalid && bookingForm.get('purpose')?.touched" class="text-red-600 text-sm mt-1">
                  Purpose is required (min 10 characters)
                </p>
              </div>
            </div>

            <!-- Step 3: Add-ons -->
            <div *ngIf="currentStep === 3" class="space-y-6 animate-fadeIn">
              <h2 class="text-2xl font-bold text-gray-900 mb-6"><i class="fas fa-plus-circle mr-3 text-primary-600"></i>Add-ons (Optional)</h2>

              <div *ngIf="availableAddons.length === 0" class="text-center py-12 bg-gray-50 rounded-lg">
                <i class="fas fa-box-open text-gray-400 text-5xl mb-4"></i>
                <p class="text-gray-600">No add-ons available for this room</p>
              </div>

              <div *ngIf="availableAddons.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div *ngFor="let addon of availableAddons" 
                     class="border-2 rounded-xl p-6 transition-all duration-300 hover:shadow-lg"
                     [class.border-primary-500]="selectedAddons[addon.id!] > 0"
                     [class.bg-primary-50]="selectedAddons[addon.id!] > 0"
                     [class.border-gray-200]="!selectedAddons[addon.id!] || selectedAddons[addon.id!] === 0"
                >
                  <div class="flex justify-between items-start mb-4">
                    <div class="flex-1">
                      <h3 class="text-lg font-semibold text-gray-900">{{ addon.name }}</h3>
                      <p class="text-gray-600 text-sm mt-1">{{ addon.description }}</p>
                    </div>
                  </div>
                  
                  <div class="flex items-center justify-between">
                    <span class="text-xl font-bold text-primary-800">₹{{ addon.price }}</span>
                    
                    <div class="flex items-center space-x-3">
                      <button
                        type="button"
                        (click)="decrementAddon(addon.id!)"
                        class="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                        [disabled]="!selectedAddons[addon.id!] || selectedAddons[addon.id!] === 0"
                      >
                        <i class="fas fa-minus text-gray-700"></i>
                      </button>
                      
                      <span class="text-xl font-semibold w-8 text-center">{{ selectedAddons[addon.id!] || 0 }}</span>
                      
                      <button
                        type="button"
                        (click)="incrementAddon(addon.id!)"
                        class="w-10 h-10 rounded-full bg-primary-600 hover:bg-primary-700 flex items-center justify-center transition-colors"
                      >
                        <i class="fas fa-plus text-white"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div *ngIf="getAddonsTotal() > 0" class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div class="flex justify-between items-center">
                  <span class="text-gray-700 font-medium">Add-ons Subtotal:</span>
                  <span class="text-2xl font-bold text-blue-700">₹{{ getAddonsTotal() }}</span>
                </div>
              </div>
            </div>

            <!-- Step 4: Review & Confirm -->
            <div *ngIf="currentStep === 4" class="space-y-6 animate-fadeIn">
              <h2 class="text-2xl font-bold text-gray-900 mb-6"><i class="fas fa-check-circle mr-3 text-primary-600"></i>Review & Confirm</h2>

              <!-- Booking Summary -->
              <div class="bg-gradient-to-br from-primary-50 to-blue-50 rounded-xl p-6 border border-primary-200">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
                
                <div class="space-y-3">
                  <div class="flex justify-between py-2 border-b border-primary-200">
                    <span class="text-gray-700">Room:</span>
                    <span class="font-semibold">{{ selectedRoom.name }}</span>
                  </div>
                  
                  <div class="flex justify-between py-2 border-b border-primary-200">
                    <span class="text-gray-700">Date:</span>
                    <span class="font-semibold">{{ bookingForm.get('date')?.value }}</span>
                  </div>
                  
                  <div class="flex justify-between py-2 border-b border-primary-200">
                    <span class="text-gray-700">Time:</span>
                    <span class="font-semibold">{{ bookingForm.get('checkInTime')?.value }} - {{ bookingForm.get('checkOutTime')?.value }}</span>
                  </div>
                  
                  <div class="flex justify-between py-2 border-b border-primary-200">
                    <span class="text-gray-700">Duration:</span>
                    <span class="font-semibold">{{ duration }} hours</span>
                  </div>
                  
                  <div class="flex justify-between py-2 border-b border-primary-200">
                    <span class="text-gray-700">Room Cost:</span>
                    <span class="font-semibold">₹{{ estimatedCost }}</span>
                  </div>
                  
                  <div *ngIf="getAddonsTotal() > 0" class="flex justify-between py-2 border-b border-primary-200">
                    <span class="text-gray-700">Add-ons:</span>
                    <span class="font-semibold">₹{{ getAddonsTotal() }}</span>
                  </div>
                  
                  <div class="flex justify-between py-3 bg-white rounded-lg px-4 mt-4">
                    <span class="text-lg font-bold text-gray-900">Total Amount:</span>
                    <span class="text-2xl font-bold text-primary-800">₹{{ getTotalCost() }}</span>
                  </div>
                </div>
              </div>

              <!-- Selected Add-ons List -->
              <div *ngIf="getSelectedAddonsList().length > 0" class="bg-white border border-gray-200 rounded-xl p-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">Selected Add-ons</h3>
                <div class="space-y-2">
                  <div *ngFor="let addon of getSelectedAddonsList()" class="flex justify-between items-center py-2 border-b border-gray-100">
                    <div>
                      <span class="font-medium">{{ addon.name }}</span>
                      <span class="text-gray-600 text-sm ml-2">(x{{ addon.quantity }})</span>
                    </div>
                    <span class="font-semibold">₹{{ addon.subtotal }}</span>
                  </div>
                </div>
              </div>

              <!-- Personal Details -->
              <div class="bg-white border border-gray-200 rounded-xl p-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p class="text-sm text-gray-600">Name</p>
                    <p class="font-medium">{{ bookingForm.get('firstName')?.value }} {{ bookingForm.get('lastName')?.value }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-600">Email</p>
                    <p class="font-medium">{{ bookingForm.get('email')?.value }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-600">Phone</p>
                    <p class="font-medium">{{ bookingForm.get('phone')?.value }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-600">Purpose</p>
                    <p class="font-medium">{{ bookingForm.get('purpose')?.value }}</p>
                  </div>
                </div>
              </div>

              <!-- Terms & Conditions -->
              <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <label class="flex items-start cursor-pointer">
                  <input
                    type="checkbox"
                    [(ngModel)]="termsAccepted"
                    [ngModelOptions]="{standalone: true}"
                    class="mt-1 mr-3 h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span class="text-sm text-gray-700">
                    I agree to the <a href="#" class="text-primary-600 hover:underline">terms and conditions</a> and 
                    <a href="#" class="text-primary-600 hover:underline">cancellation policy</a>
                  </span>
                </label>
              </div>
            </div>

            <!-- Form Actions -->
            <div class="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
              <app-button 
                *ngIf="currentStep > 1"
                variant="outline"
                size="lg"
                type="button"
                (click)="previousStep()"
              >
                <i class="fas fa-arrow-left mr-2"></i>Previous
              </app-button>

              <div class="flex-1"></div>

              <app-button 
                *ngIf="currentStep < 4"
                variant="primary"
                size="lg"
                type="button"
                (click)="nextStep()"
                [disabled]="!canProceed()"
              >
                Next<i class="fas fa-arrow-right ml-2"></i>
              </app-button>

              <app-button 
                *ngIf="currentStep === 4"
                variant="primary"
                size="lg"
                type="submit"
                [disabled]="submitting || !termsAccepted"
              >
                <span *ngIf="!submitting">
                   <i class="fas fa-check-circle mr-2"></i>Confirm Booking
                </span>
                <span *ngIf="submitting">
                  <i class="fas fa-spinner fa-spin mr-2"></i>Processing...
                </span>
              </app-button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <div 
      *ngIf="showSuccessModal"
      class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
    >
      <div class="bg-white rounded-xl shadow-2xl max-w-md w-full p-8 text-center transform scale-100 transition-transform">
        <div class="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <i class="fas fa-check text-white text-4xl"></i>
        </div>
        <h2 class="text-3xl font-bold text-gray-900 mb-3">Booking Confirmed!</h2>
        <p class="text-gray-600 mb-6">Your venue has been successfully booked. We've sent a confirmation email to {{ bookingForm.get('email')?.value }}.</p>
        
        <div class="bg-gray-50 rounded-lg p-4 mb-6">
          <p class="text-sm text-gray-600 mb-1">Booking Reference</p>
          <p class="text-2xl font-bold text-primary-800">{{ bookingCode }}</p>
        </div>

        <div class="space-y-3">
          <app-button variant="primary" size="lg" class="w-full" (click)="viewMyBookings()">
            <i class="fas fa-list mr-2"></i>View My Bookings
          </app-button>
          <app-button variant="outline" size="md" class="w-full" (click)="bookAnother()">
            Book Another Venue
          </app-button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    .animate-fadeIn {
      animation: fadeIn 0.3s ease-out;
    }
  `]
})
export class BookingFormComponent implements OnInit {
  // Component state
  currentStep = 1;
  loading = false;
  error = '';
  submitting = false;
  showSuccessModal = false;
  termsAccepted = false;
  bookingCode = '';
  isNavigating = false; // Prevent double-clicking Next button

  // Availability checking
  checkingAvailability = false;
  availabilityError = '';
  availabilityChecked = false;

  // Form and data
  bookingForm!: FormGroup;
  selectedRoom: Room | null = null;
  availableAddons: Addon[] = [];
  selectedAddons: { [addonId: number]: number } = {};

  // Steps configuration
  steps: Step[] = [
    { number: 1, title: 'Date & Time', completed: false },
    { number: 2, title: 'Personal Info', completed: false },
    { number: 3, title: 'Add-ons', completed: false },
    { number: 4, title: 'Review', completed: false }
  ];

  // Time slots (8 AM to 10 PM)
  timeSlots: string[] = [];
  minDate = '';

  // Computed values
  get duration(): number {
    const start = this.bookingForm.get('checkInTime')?.value;
    const end = this.bookingForm.get('checkOutTime')?.value;
    if (start && end) {
      const startHour = parseInt(start.split(':')[0]);
      const endHour = parseInt(end.split(':')[0]);
      return Math.max(0, endHour - startHour);
    }
    return 0;
  }

  get estimatedCost(): number {
    if (this.selectedRoom && this.duration > 0) {
      return this.selectedRoom.rate_per_hour * this.duration;
    }
    return 0;
  }

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService,
    private bookingService: BookingService,
    private authService: AuthService,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.generateTimeSlots();
    this.setMinDate();

    const roomId = this.route.snapshot.paramMap.get('roomId');
    if (roomId) {
      this.loadRoomDetails(+roomId);
    } else {
      this.error = 'Invalid room ID';
      this.cd.detectChanges();
    }

    // Check if room data passed via navigation state
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras?.state) {
      const room = navigation.extras.state['room'];
      if (room) {
        this.selectedRoom = room;
        this.cd.detectChanges();
      }
    }

    // Pre-fill user data if available
    this.prefillUserData();
  }

  initializeForm(): void {
    this.bookingForm = this.fb.group({
      date: ['', Validators.required],
      checkInTime: ['', Validators.required],
      checkOutTime: ['', Validators.required],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      address: ['', [Validators.required, Validators.minLength(10)]],
      purpose: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  generateTimeSlots(): void {
    for (let hour = 8; hour <= 22; hour++) {
      const time = `${hour.toString().padStart(2, '0')}:00`;
      this.timeSlots.push(time);
    }
  }

  setMinDate(): void {
    const today = new Date();
    today.setDate(today.getDate() + 1); // Minimum tomorrow
    this.minDate = today.toISOString().split('T')[0];
  }

  prefillUserData(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.bookingForm.patchValue({
        firstName: (user as any).first_name || '',
        lastName: (user as any).last_name || '',
        email: user.email || ''
      });
    }
  }

  loadRoomDetails(roomId: number): void {
    this.loading = true;
    this.error = '';
    this.cd.detectChanges();

    this.roomService.getRoomById(roomId).subscribe({
      next: (room) => {
        this.selectedRoom = room;
        this.loading = false;
        this.loadAddons(roomId);
        this.cd.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading room:', err);
        this.error = 'Failed to load room details. Please try again.';
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  loadAddons(roomId: number): void {
    this.roomService.getAddonsByRoom(roomId).subscribe({
      next: (addons) => {
        this.availableAddons = addons;
        console.log('Loaded addons for room', roomId, ':', addons);
        this.cd.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading addons:', err);
        // Don't show error, just continue without addons
        this.availableAddons = [];
      }
    });
  }

  checkAvailability(): void {
    const date = this.bookingForm.get('date')?.value;
    const checkInTime = this.bookingForm.get('checkInTime')?.value;
    const checkOutTime = this.bookingForm.get('checkOutTime')?.value;

    // Only check if all required fields are filled and we have a room
    if (!date || !checkInTime || !checkOutTime || !this.selectedRoom) {
      this.availabilityChecked = false;
      return;
    }

    // Validate time order
    if (checkOutTime <= checkInTime) {
      this.availabilityError = 'Check-out time must be after check-in time';
      this.availabilityChecked = false;
      return;
    }

    this.checkingAvailability = true;
    this.availabilityError = '';
    this.availabilityChecked = false;

    this.roomService.checkAvailability(this.selectedRoom.id!, date, checkInTime, checkOutTime)
      .subscribe({
        next: (response: any) => {
          this.checkingAvailability = false;
          if (response.available) {
            this.availabilityError = '';
            this.availabilityChecked = true;
            console.log('Room is available:', response.message);
          } else {
            this.availabilityError = response.message || response.error || 'This time slot is not available';
            this.availabilityChecked = false;
            console.log('Room not available:', response);
          }
          this.cd.detectChanges();
        },
        error: (err: any) => {
          console.error('Error checking availability:', err);
          this.availabilityError = 'Error checking availability. Please try again.';
          this.checkingAvailability = false;
          this.availabilityChecked = false;
          this.cd.detectChanges();
        }
      });
  }

  canProceed(): boolean {
    switch (this.currentStep) {
      case 1:
        return (this.bookingForm.get('date')?.valid ?? false) &&
          (this.bookingForm.get('checkInTime')?.valid ?? false) &&
          (this.bookingForm.get('checkOutTime')?.valid ?? false) &&
          this.duration > 0 &&
          !this.availabilityError && // No collision detected
          this.availabilityChecked; // Availability has been checked
      case 2:
        return (this.bookingForm.get('firstName')?.valid ?? false) &&
          (this.bookingForm.get('lastName')?.valid ?? false) &&
          (this.bookingForm.get('email')?.valid ?? false) &&
          (this.bookingForm.get('phone')?.valid ?? false) &&
          (this.bookingForm.get('address')?.valid ?? false) &&
          (this.bookingForm.get('purpose')?.valid ?? false);
      case 3:
        return true; // Add-ons are optional
      case 4:
        return this.termsAccepted;
      default:
        return false;
    }
  }

  nextStep(): void {
    console.log('nextStep() called - Current step:', this.currentStep, 'canProceed:', this.canProceed(), 'isNavigating:', this.isNavigating);

    // Prevent double-clicking
    if (this.isNavigating) {
      console.log('Navigation already in progress, ignoring...');
      return;
    }

    if (this.canProceed()) {
      this.isNavigating = true;
      this.steps[this.currentStep - 1].completed = true;
      this.currentStep++;
      console.log('Moving to step:', this.currentStep);

      // Reset navigation flag after a short delay
      setTimeout(() => {
        this.isNavigating = false;
        console.log('Navigation flag reset');
      }, 300);
    } else {
      // Mark all fields as touched to show errors
      Object.keys(this.bookingForm.controls).forEach(key => {
        this.bookingForm.get(key)?.markAsTouched();
      });
      console.log('Cannot proceed from step:', this.currentStep);
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  incrementAddon(addonId: number): void {
    if (!this.selectedAddons[addonId]) {
      this.selectedAddons[addonId] = 0;
    }
    this.selectedAddons[addonId]++;
  }

  decrementAddon(addonId: number): void {
    if (this.selectedAddons[addonId] && this.selectedAddons[addonId] > 0) {
      this.selectedAddons[addonId]--;
    }
  }

  getAddonsTotal(): number {
    let total = 0;
    Object.keys(this.selectedAddons).forEach(addonId => {
      const addon = this.availableAddons.find(a => a.id === +addonId);
      if (addon && this.selectedAddons[+addonId] > 0) {
        total += addon.price * this.selectedAddons[+addonId];
      }
    });
    return total;
  }

  getTotalCost(): number {
    return this.estimatedCost + this.getAddonsTotal();
  }

  getSelectedAddonsList(): Array<{ name: string; quantity: number; price: number; subtotal: number }> {
    const list: Array<{ name: string; quantity: number; price: number; subtotal: number }> = [];
    Object.keys(this.selectedAddons).forEach(addonId => {
      if (this.selectedAddons[+addonId] > 0) {
        const addon = this.availableAddons.find(a => a.id === +addonId);
        if (addon) {
          list.push({
            name: addon.name,
            quantity: this.selectedAddons[+addonId],
            price: addon.price,
            subtotal: addon.price * this.selectedAddons[+addonId]
          });
        }
      }
    });
    return list;
  }

  onSubmit(): void {
    if (!this.canProceed() || !this.selectedRoom || this.submitting) {
      return;
    }

    this.submitting = true;

    // Transform form data to BookingFormData
    const formData: BookingFormData = {
      roomId: this.selectedRoom.id!,
      venueId: this.selectedRoom.venue_id,
      date: this.bookingForm.get('date')?.value,
      checkInTime: this.bookingForm.get('checkInTime')?.value,
      checkOutTime: this.bookingForm.get('checkOutTime')?.value,
      firstName: this.bookingForm.get('firstName')?.value,
      lastName: this.bookingForm.get('lastName')?.value,
      email: this.bookingForm.get('email')?.value,
      phone: this.bookingForm.get('phone')?.value,
      address: this.bookingForm.get('address')?.value,
      purpose: this.bookingForm.get('purpose')?.value,
      selectedAddons: []
    };

    // Add selected addons
    Object.keys(this.selectedAddons).forEach(addonId => {
      if (this.selectedAddons[+addonId] > 0) {
        const addon = this.availableAddons.find(a => a.id === +addonId);
        if (addon) {
          formData.selectedAddons.push({
            addon_id: addon.id!,
            quantity: this.selectedAddons[+addonId],
            name: addon.name,
            price: addon.price
          });
        }
      }
    });

    // Get current user ID
    const user = this.authService.getCurrentUser();
    if (!user || !user.id) {
      alert('User not authenticated. Please log in again.');
      this.submitting = false;
      return;
    }

    // Submit booking
    console.log('Submitting booking with formData:', formData);
    this.bookingService.createBooking(formData, user.id).subscribe({
      next: (booking: any) => {
        console.log('Booking created successfully:', booking);
        this.bookingCode = booking.booking_code || `BK${booking.id}`;
        this.submitting = false;
        this.showSuccessModal = true;
        console.log('Success modal should show, bookingCode:', this.bookingCode);
        this.cd.detectChanges(); // Force change detection
      },
      error: (err: any) => {
        console.error('Booking error:', err);
        alert('Failed to create booking: ' + (err.error?.detail || 'Please try again'));
        this.submitting = false;
        this.cd.detectChanges();
      }
    });
  }

  viewMyBookings(): void {
    this.router.navigate(['/customer/bookings']);
  }

  bookAnother(): void {
    this.router.navigate(['/customer/venues']);
  }

  goToVenues(): void {
    this.router.navigate(['/customer/venues']);
  }
}
