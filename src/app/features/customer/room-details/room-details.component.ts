import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { RoomService } from '../../../core/services/room.service';
import { VenueService, Venue } from '../../../core/services/venue.service';
import { Room, Addon } from '../../../core/models/room.model';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-room-details',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingComponent, ButtonComponent],
  template: `
    <div *ngIf="loading" class="min-h-screen flex items-center justify-center">
      <app-loading [show]="true" size="lg"></app-loading>
    </div>

    <div *ngIf="error && !loading" class="min-h-screen flex items-center justify-center">
      <div class="text-center">
        <i class="fas fa-exclamation-circle text-red-500 text-5xl mb-4"></i>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Error Loading Room</h2>
        <p class="text-gray-600 mb-4">{{ error }}</p>
        <app-button variant="primary" (click)="goBack()">Go Back</app-button>
      </div>
    </div>

    <div *ngIf="room && !loading" class="min-h-screen bg-gray-50">
      <!-- Breadcrumb -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav class="flex text-sm text-gray-600">
          <a routerLink="/customer/venues" class="hover:text-primary-800">Venues</a>
          <span class="mx-2">/</span>
          <span class="text-gray-900 font-medium">{{ room.name }}</span>
        </nav>
      </div>

      <!-- Image Gallery -->
      <div class="bg-white mb-8">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4" *ngIf="room.room_images && room.room_images.length > 0">
            <!-- Main Image -->
            <div class="md:col-span-2 h-96 rounded-lg overflow-hidden">
              <img 
                [src]="currentImage" 
                [alt]="room.name"
                class="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
                (click)="openImageModal(currentImageIndex)"
              />
            </div>
            
            <!-- Thumbnail Grid -->
            <div class="grid grid-cols-2 gap-4 h-96">
              <div 
                *ngFor="let image of room.room_images.slice(0, 4); let i = index"
                class="h-auto rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                (click)="changeImage(i)"
                [class.ring-2]="i === currentImageIndex"
                [class.ring-primary-800]="i === currentImageIndex"
              >
                <img [src]="image" [alt]="room.name + ' - ' + (i + 1)" class="w-full h-full object-cover" />
              </div>
              <div 
                *ngIf="room.room_images.length > 4"
                class="h-auto rounded-lg overflow-hidden cursor-pointer bg-gray-900 flex items-center justify-center relative"
                (click)="openImageModal(4)"
              >
                <img [src]="room.room_images[4]" [alt]="room.name" class="w-full h-full object-cover opacity-50" />
                <div class="absolute inset-0 flex items-center justify-center text-white text-xl font-bold">
                  +{{ room.room_images.length - 4 }} more
                </div>
              </div>
            </div>
          </div>

          <!-- Fallback if no images -->
          <div *ngIf="!room.room_images || room.room_images.length === 0" class="h-96 bg-gray-200 rounded-lg flex items-center justify-center">
            <div class="text-center">
              <i class="fas fa-building text-gray-400 text-6xl mb-4"></i>
              <p class="text-gray-500 text-lg">No images available</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Room Details -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Main Content -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Room Info Card -->
            <div class="bg-white rounded-lg shadow p-6">
              <div class="flex justify-between items-start mb-4">
                <div>
                  <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ room.name }}</h1>
                  <p class="text-xl text-gray-600">{{ room.type }}</p>
                </div>
                <div class="text-right">
                  <div class="text-3xl font-bold text-primary-800">₹{{ room.rate_per_hour }}</div>
                  <div class="text-sm text-gray-600">per hour</div>
                </div>
              </div>

              <!-- Key Features -->
              <div class="grid grid-cols-2 md:grid-cols-3 gap-4 py-6 border-y border-gray-200">
                <div class="flex items-center">
                  <div class="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
                    <i class="fas fa-users text-primary-800 text-xl"></i>
                  </div>
                  <div>
                    <div class="text-sm text-gray-600">Capacity</div>
                    <div class="font-semibold text-gray-900">{{ room.capacity }} guests</div>
                  </div>
                </div>

                <div class="flex items-center">
                  <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <i class="fas fa-door-open text-blue-600 text-xl"></i>
                  </div>
                  <div>
                    <div class="text-sm text-gray-600">Type</div>
                    <div class="font-semibold text-gray-900">{{ room.type }}</div>
                  </div>
                </div>
              </div>

              <!-- Description -->
              <div class="mt-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-3">About this room</h3>
                <p class="text-gray-700 leading-relaxed" *ngIf="room.description">{{ room.description }}</p>
                <p class="text-gray-500 italic" *ngIf="!room.description">No description available</p>
              </div>
            </div>

            <!-- Amenities -->
            <div class="bg-white rounded-lg shadow p-6" *ngIf="room.amenities && room.amenities.length > 0">
              <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <i class="fas fa-star mr-2 text-yellow-500"></i>Amenities & Features
              </h3>
              <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div *ngFor="let amenity of room.amenities" class="flex items-center">
                  <i class="fas fa-check text-green-500 mr-2"></i>
                  <span class="text-gray-700">{{ amenity }}</span>
                </div>
              </div>
            </div>

            <!-- Addons -->
            <div class="bg-white rounded-lg shadow p-6" *ngIf="addons && addons.length > 0">
              <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <i class="fas fa-plus-circle mr-2 text-primary-800"></i>Available Add-ons
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div *ngFor="let addon of addons" class="border border-gray-200 rounded-lg p-4">
                  <div class="flex justify-between items-start mb-2">
                    <h4 class="font-semibold text-gray-900">{{ addon.name }}</h4>
                    <span class="text-primary-800 font-bold">₹{{ addon.price }}</span>
                  </div>
                  <p class="text-sm text-gray-600">{{ addon.description }}</p>
                </div>
              </div>
            </div>

            <!-- Venue Details -->
            <div class="bg-white rounded-lg shadow p-6" *ngIf="venue">
              <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <i class="fas fa-building mr-2 text-primary-800"></i>Venue Information
              </h3>
              
              <div class="space-y-4">
                <!-- Venue Name -->
                <div>
                  <p class="text-sm text-gray-600 mb-1">Venue Name</p>
                  <p class="font-semibold text-gray-900">{{ venue.name }}</p>
                </div>

                <!-- Address -->
                <div>
                  <p class="text-sm text-gray-600 mb-1 flex items-center">
                    <i class="fas fa-map-marker-alt mr-2 text-red-500"></i>Address
                  </p>
                  <p class="text-gray-700">{{ venue.address }}</p>
                  <p class="text-gray-700">{{ venue.city }}, {{ venue.state }} {{ venue.postal_code }}</p>
                  <p class="text-gray-700">{{ venue.country }}</p>
                </div>

                <!-- Contact Information -->
                <div *ngIf="venue.contact_phone || venue.contact_email" class="border-t border-gray-200 pt-4">
                  <p class="text-sm text-gray-600 mb-2">Contact Information</p>
                  
                  <div *ngIf="venue.contact_phone" class="flex items-center text-gray-700 mb-2">
                    <i class="fas fa-phone text-green-600 mr-3 w-5"></i>
                    <a [href]="'tel:' + venue.contact_phone" class="hover:text-primary-800">{{ venue.contact_phone }}</a>
                  </div>
                  
                  <div *ngIf="venue.contact_email" class="flex items-center text-gray-700">
                    <i class="fas fa-envelope text-blue-600 mr-3 w-5"></i>
                    <a [href]="'mailto:' + venue.contact_email" class="hover:text-primary-800">{{ venue.contact_email }}</a>
                  </div>
                </div>

                <!-- Description -->
                <div *ngIf="venue.description" class="border-t border-gray-200 pt-4">
                  <p class="text-sm text-gray-600 mb-2">About the Venue</p>
                  <p class="text-gray-700">{{ venue.description }}</p>
                </div>
              </div>
            </div>

            <!-- Reviews Section (Placeholder) -->
            <div class="bg-white rounded-lg shadow p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <i class="fas fa-comment-dots mr-2 text-primary-800"></i>Customer Reviews
              </h3>
              <div class="text-center py-8 text-gray-500">
                <i class="fas fa-star text-gray-300 text-3xl mb-2"></i>
                <p>No reviews yet. Be the first to review!</p>
              </div>
            </div>
          </div>

          <!-- Booking Sidebar -->
          <div class="lg:col-span-1">
            <div class="bg-white rounded-lg shadow p-6 sticky top-4">
              <h3 class="text-xl font-bold text-gray-900 mb-4">Book this Room</h3>
              
              <!-- Pricing Summary -->
              <div class="bg-gray-50 rounded-lg p-4 mb-6">
                <div class="flex justify-between items-center mb-2">
                  <span class="text-gray-600">Hourly Rate:</span>
                  <span class="text-xl font-bold text-primary-800">₹{{ room.rate_per_hour }}</span>
                </div>
                <div class="text-sm text-gray-500">
                  <i class="fas fa-info-circle mr-1"></i>
                  Additional charges may apply for add-ons
                </div>
              </div>

              <!-- Quick Info -->
              <div class="space-y-3 mb-6">
                <div class="flex items-center text-gray-700">
                  <i class="fas fa-users w-6 text-primary-800"></i>
                  <span>Up to {{ room.capacity }} guests</span>
                </div>
                <div class="flex items-center text-gray-700">
                  <i class="fas fa-clock w-6 text-primary-800"></i>
                  <span>Minimum 1 hour booking</span>
                </div>
                <div class="flex items-center" [class.text-green-600]="room.status !== false" [class.text-red-600]="room.status === false">
                  <i class="fas w-6" [class.fa-check-circle]="room.status !== false" [class.fa-times-circle]="room.status === false"></i>
                  <span>{{ room.status !== false ? 'Available for booking' : 'Not available' }}</span>
                </div>
              </div>

              <!-- Availability Status Banner -->
              <div *ngIf="room.status === false" class="bg-red-50 border border-red-300 rounded-lg p-4 mb-6">
                <div class="flex items-start">
                  <i class="fas fa-exclamation-triangle text-red-600 mr-2 mt-0.5"></i>
                  <div>
                    <p class="font-semibold text-red-800 text-sm">Room Not Available</p>
                    <p class="text-red-700 text-xs mt-1">This room is currently unavailable for booking. Please check back later or choose another room.</p>
                  </div>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="space-y-3">
                <app-button 
                  variant="primary" 
                  size="lg" 
                  class="w-full"
                  (click)="startBooking()"
                  [disabled]="room.status === false"
                >
                  <i class="fas fa-calendar-check mr-2"></i>
                  {{ room.status === false ? 'Booking Unavailable' : 'Start Booking' }}
                </app-button>

                <button 
                  (click)="goBack()"
                  class="w-full py-3 px-4 border-2 border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                >
                  <i class="fas fa-arrow-left mr-2"></i>Back to Venues
                </button>
              </div>

              <!-- Contact Info -->
              <div class="mt-6 pt-6 border-t border-gray-200">
                <p class="text-sm text-gray-600 mb-2">
                  <i class="fas fa-question-circle mr-1"></i>
                  Need help with your booking?
                </p>
                <p class="text-sm text-primary-800 font-medium">Contact support</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Image Modal (Simple version) -->
    <div 
      *ngIf="showImageModal"
      class="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
      (click)="closeImageModal()"
    >
      <div class="max-w-6xl w-full">
        <button 
          (click)="closeImageModal()" 
          class="absolute top-4 right-4 text-white text-3xl hover:text-gray-300 z-10"
        >
          <i class="fas fa-times"></i>
        </button>
        
        <img 
          [src]="currentImage" 
          [alt]="room?.name"
          class="max-w-full max-h-screen mx-auto"
          (click)="$event.stopPropagation()"
        />

        <!-- Navigation -->
        <div class="flex justify-between absolute inset-x-0 top-1/2 px-4" *ngIf="room && room.room_images && room.room_images.length > 1">
          <button 
            (click)="previousImage(); $event.stopPropagation()"
            class="bg-white bg-opacity-50 hover:bg-opacity-75 text-black rounded-full w-12 h-12 flex items-center justify-center"
          >
            <i class="fas fa-chevron-left"></i>
          </button>
          <button 
            (click)="nextImage(); $event.stopPropagation()"
            class="bg-white bg-opacity-50 hover:bg-opacity-75 text-black rounded-full w-12 h-12 flex items-center justify-center"
          >
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class RoomDetailsComponent implements OnInit {
  room: Room | null = null;
  venue: Venue | null = null;
  addons: Addon[] = [];
  loading = false;
  error = '';
  currentImageIndex = 0;
  showImageModal = false;

  get currentImage(): string {
    if (this.room && this.room.room_images && this.room.room_images.length > 0) {
      return this.room.room_images[this.currentImageIndex];
    }
    return '';
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService,
    private venueService: VenueService,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const roomId = params.get('id');
      if (roomId) {
        this.loadRoomDetails(+roomId);
      } else {
        this.error = 'Invalid room ID';
        this.cd.detectChanges();
      }
    });
  }

  loadRoomDetails(roomId: number): void {
    this.loading = true;
    this.error = '';
    this.cd.detectChanges();

    this.roomService.getRoomById(roomId).subscribe({
      next: (room) => {
        this.room = room;
        this.loading = false;
        this.cd.detectChanges();

        // Load venue details if needed
        if (room.venue_id) {
          this.loadVenueDetails(room.venue_id);
        }

        // Load addons
        this.loadAddons(room.id!);
      },
      error: (err) => {
        console.error('Error loading room:', err);
        this.error = 'Room not found or failed to load.';
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  loadVenueDetails(venueId: number): void {
    this.venueService.getVenue(venueId).subscribe({
      next: (venue) => {
        this.venue = venue;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading venue:', err);
      }
    });
  }

  loadAddons(roomId: number): void {
    this.roomService.getAddonsByRoom(roomId).subscribe({
      next: (addons) => {
        this.addons = addons.filter(a => a.is_active);
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading addons:', err);
        // Don't show error for addons, just log it
      }
    });
  }

  changeImage(index: number): void {
    if (this.room && this.room.room_images && index >= 0 && index < this.room.room_images.length) {
      this.currentImageIndex = index;
    }
  }

  openImageModal(index: number): void {
    this.currentImageIndex = index;
    this.showImageModal = true;
  }

  closeImageModal(): void {
    this.showImageModal = false;
  }

  nextImage(): void {
    if (this.room && this.room.room_images) {
      this.currentImageIndex = (this.currentImageIndex + 1) % this.room.room_images.length;
    }
  }

  previousImage(): void {
    if (this.room && this.room.room_images) {
      this.currentImageIndex = (this.currentImageIndex - 1 + this.room.room_images.length) % this.room.room_images.length;
    }
  }

  startBooking(): void {
    if (this.room) {
      // Navigate to booking form with room pre-filled
      this.router.navigate(['/customer/book', this.room.id], {
        state: { room: this.room, venue: this.venue }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/customer/venues']);
  }
}
