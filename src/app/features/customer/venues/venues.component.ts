import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { VenueService, Venue, Room } from '../../../core/services/venue.service';
import { SearchService } from '../../../core/services/search.service';
import { RoomService } from '../../../core/services/room.service';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-customer-venues',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, LoadingComponent, ButtonComponent],
  template: `
    <!-- Hero section with search -->
    <div class="bg-gradient-to-r from-primary-800 to-primary-900 text-white py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 class="text-4xl font-bold mb-4">Discover Perfect Venues</h1>
        <p class="text-xl mb-6 text-gray-200">Find and book the ideal space for your special events</p>
        
        <!-- Search Bar -->
        <div class="max-w-2xl bg-white rounded-lg shadow-lg p-4">
          <div class="flex gap-3">
            <input 
              type="text" 
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange()"
              class="flex-1 px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600 text-gray-900" 
              placeholder="Search by city or venue name..."
            />
            <button 
              (click)="applyFilters()"
              class="bg-primary-800 text-white px-6 py-3 rounded-md hover:bg-primary-900 transition-colors font-medium"
            >
              <i class="fas fa-search mr-2"></i>Search
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="flex flex-col md:flex-row gap-6">
        <!-- Filters Sidebar -->
        <div class="w-full md:w-64 flex-shrink-0">
          <div class="bg-white rounded-lg shadow p-6 sticky top-4">
            <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <i class="fas fa-filter mr-2 text-primary-800"></i>Filters
            </h3>
            
            <!-- Capacity Filter -->
            <div class="mb-6">
              <label class="block text-sm font-medium text-gray-700 mb-2">Capacity</label>
              <input 
                type="number" 
                [(ngModel)]="filters.capacity"
                (ngModelChange)="applyFilters()"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600" 
                placeholder="Min guests"
                min="1"
              />
            </div>

            <!-- Room Type Filter -->
            <div class="mb-6">
              <label class="block text-sm font-medium text-gray-700 mb-2">Room Type</label>
              <select 
                [(ngModel)]="filters.room_type"
                (ngModelChange)="applyFilters()"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
              >
                <option value="">All Types</option>
                <option value="Party Hall">Party Hall</option>
                <option value="Conference Room">Conference Room</option>
                <option value="Banquet Hall">Banquet Hall</option>
                <option value="Meeting Room">Meeting Room</option>
              </select>
            </div>

            <!-- Clear Filters Button -->
            <button 
              (click)="clearFilters()"
              class="w-full py-2 px-4 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>

        <!-- Main Content -->
        <div class="flex-1">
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

          <!-- Results Count -->
          <div *ngIf="!loading && !error" class="mb-4 flex justify-between items-center">
            <p class="text-gray-600">
              <span class="font-semibold text-gray-900">{{ (filteredRooms || allRooms).length }}</span> 
              {{ (filteredRooms || allRooms).length === 1 ? 'room' : 'rooms' }} available
            </p>
            <div class="flex gap-2">
              <button 
                (click)="viewMode = 'grid'" 
                [class.bg-primary-800]="viewMode === 'grid'"
                [class.text-white]="viewMode === 'grid'"
                [class.bg-gray-200]="viewMode !== 'grid'"
                class="px-3 py-2 rounded-md transition-colors"
                title="Grid view"
              >
                <i class="fas fa-th"></i>
              </button>
              <button 
                (click)="viewMode = 'list'" 
                [class.bg-primary-800]="viewMode === 'list'"
                [class.text-white]="viewMode === 'list'"
                [class.bg-gray-200]="viewMode !== 'list'"
                class="px-3 py-2 rounded-md transition-colors"
                title="List view"
              >
                <i class="fas fa-list"></i>
              </button>
            </div>
          </div>

          <!-- Empty State -->
          <div *ngIf="!loading && !error && (filteredRooms || allRooms).length === 0" class="text-center py-12">
            <i class="fas fa-search text-gray-400 text-5xl mb-4"></i>
            <h3 class="text-xl font-medium text-gray-900 mb-2">No rooms found</h3>
            <p class="text-gray-600 mb-4">Try adjusting your search criteria</p>
            <app-button variant="outline" size="md" (click)="clearFilters()">
              Clear Filters
            </app-button>
          </div>

          <!-- Grid View -->
          <div *ngIf="!loading && !error && viewMode === 'grid' && (filteredRooms || allRooms).length > 0">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div 
                *ngFor="let room of (filteredRooms || allRooms)" 
                class="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden"
              >
                <!-- Room Image -->
                <div class="relative h-48 bg-gray-200">
                  <img 
                    *ngIf="room.room_images && room.room_images.length > 0"
                    [src]="room.room_images[0]" 
                    [alt]="room.name"
                    class="w-full h-full object-cover"
                  />
                  <div *ngIf="!room.room_images || room.room_images.length === 0" class="flex items-center justify-center h-full">
                    <i class="fas fa-building text-gray-400 text-4xl"></i>
                  </div>
                  <div class="absolute top-2 right-2 bg-primary-800 text-white px-3 py-1 rounded-full text-sm font-medium">
                    ₹{{ room.rate_per_hour }}/hr
                  </div>
                </div>

                <!-- Room Details -->
                <div class="p-4">
                  <h3 class="text-lg font-semibold text-gray-900 mb-1">{{ room.name }}</h3>
                  <p class="text-sm text-primary-800 font-medium mb-1" *ngIf="room.venue_name">
                    <i class="fas fa-map-marker-alt mr-1"></i>{{ room.venue_name }}
                  </p>
                  <p class="text-sm text-gray-600 mb-3">{{ room.type }}</p>
                  
                  <div class="flex items-center justify-between text-sm text-gray-600 mb-3">
                    <div class="flex items-center">
                      <i class="fas fa-users mr-1 text-primary-800"></i>
                      <span>{{ room.capacity }} guests</span>
                    </div>
                    <div class="flex items-center">
                      <i class="fas mr-1" [class.fa-check-circle]="room.status !== false" [class.fa-times-circle]="room.status === false" [class.text-green-500]="room.status !== false" [class.text-red-500]="room.status === false"></i>
                      <span *ngIf="room.status !== false" class="text-green-500">Available</span>
                      <span *ngIf="room.status === false" class="text-red-500">Not Available</span>
                    </div>
                  </div>

                  <!-- Amenities -->
                  <div *ngIf="room.amenities && room.amenities.length > 0" class="mb-3">
                    <div class="flex flex-wrap gap-1">
                      <span 
                        *ngFor="let amenity of room.amenities.slice(0, 3)" 
                        class="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                      >
                        {{ amenity }}
                      </span>
                      <span *ngIf="room.amenities.length > 3" class="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                        +{{ room.amenities.length - 3 }} more
                      </span>
                    </div>
                  </div>

                  <app-button 
                    variant="primary" 
                    size="sm" 
                    class="w-full"
                    (click)="viewRoomDetails(room)"
                  >
                    View Details
                  </app-button>
                </div>
              </div>
            </div>
          </div>

          <!-- List View -->
          <div *ngIf="!loading && !error && viewMode === 'list' && (filteredRooms || allRooms).length > 0" class="space-y-4">
            <div 
              *ngFor="let room of (filteredRooms || allRooms)" 
              class="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden"
            >
              <div class="flex flex-col sm:flex-row">
                <!-- Room Image -->
                <div class="relative w-full sm:w-48 h-48 bg-gray-200 flex-shrink-0">
                  <img 
                    *ngIf="room.room_images && room.room_images.length > 0"
                    [src]="room.room_images[0]" 
                    [alt]="room.name"
                    class="w-full h-full object-cover"
                  />
                  <div *ngIf="!room.room_images || room.room_images.length === 0" class="flex items-center justify-center h-full">
                    <i class="fas fa-building text-gray-400 text-4xl"></i>
                  </div>
                </div>

                <!-- Room Details -->
                <div class="flex-1 p-6">
                  <div class="flex justify-between items-start mb-2">
                    <div>
                      <h3 class="text-xl font-semibold text-gray-900 mb-1">{{ room.name }}</h3>
                      <p class="text-sm text-primary-800 font-medium mb-1" *ngIf="room.venue_name">
                        <i class="fas fa-map-marker-alt mr-1"></i>{{ room.venue_name }}
                      </p>
                      <p class="text-gray-600">{{ room.type }}</p>
                    </div>
                    <div class="text-right">
                      <div class="text-2xl font-bold text-primary-800">₹{{ room.rate_per_hour }}</div>
                      <div class="text-sm text-gray-600">per hour</div>
                    </div>
                  </div>

                  <p *ngIf="room.description" class="text-gray-600 mb-4 line-clamp-2">{{ room.description }}</p>

                  <div class="flex flex-wrap gap-4 mb-4">
                    <div class="flex items-center text-gray-700">
                      <i class="fas fa-users mr-2 text-primary-800"></i>
                      <span>{{ room.capacity }} guests</span>
                    </div>
                    <div class="flex items-center" [class.text-green-600]="room.status !== false" [class.text-red-600]="room.status === false">
                      <i class="fas mr-2" [class.fa-check-circle]="room.status !== false" [class.fa-times-circle]="room.status === false"></i>
                      <span>{{ room.status !== false ? 'Available' : 'Not Available' }}</span>
                    </div>
                  </div>

                  <!-- Amenities -->
                  <div *ngIf="room.amenities && room.amenities.length > 0" class="mb-4">
                    <div class="flex flex-wrap gap-2">
                      <span 
                        *ngFor="let amenity of room.amenities" 
                        class="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-full"
                      >
                        {{ amenity }}
                      </span>
                    </div>
                  </div>

                  <app-button 
                    variant="primary" 
                    size="md"
                    (click)="viewRoomDetails(room)"
                  >
               <i class="fas fa-arrow-right mr-2"></i>View Details & Book
                  </app-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class VenuesComponent implements OnInit {
  allRooms: Room[] = [];
  filteredRooms: Room[] | null = null;
  loading = false;
  error = '';
  searchQuery = '';
  viewMode: 'grid' | 'list' = 'grid';

  filters = {
    city: '',
    capacity: null as number | null,
    room_type: ''
  };

  constructor(
    private roomService: RoomService,
    private searchService: SearchService,
    private router: Router,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadAllRooms();
  }

  loadAllRooms(): void {
    this.loading = true;
    this.error = '';

    this.roomService.getAllRooms().subscribe({
      next: (rooms) => {
        this.allRooms = rooms;
        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading rooms:', err);
        this.error = 'Failed to load rooms. Please try again.';
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  onSearchChange(): void {
    // Simple client-side filtering for quick response
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      this.filteredRooms = this.allRooms.filter(room =>
        room.name.toLowerCase().includes(query) ||
        room.type.toLowerCase().includes(query) ||
        (room.description && room.description.toLowerCase().includes(query))
      );
    } else {
      this.filteredRooms = null;
    }
  }

  applyFilters(): void {
    // Use server-side filtering if any filters are applied
    const hasFilters = this.filters.capacity || this.filters.room_type || this.searchQuery;

    if (!hasFilters) {
      this.filteredRooms = null;
      return;
    }

    this.loading = true;
    this.error = '';

    const searchFilters: any = {};

    if (this.searchQuery) {
      // Send search query as both city and venue_name to search in both fields
      searchFilters.city = this.searchQuery;
      searchFilters.venue_name = this.searchQuery;
    }
    if (this.filters.capacity) {
      searchFilters.capacity = this.filters.capacity;
    }
    if (this.filters.room_type) {
      searchFilters.room_type = this.filters.room_type;
    }

    this.searchService.searchRooms(searchFilters).subscribe({
      next: (rooms) => {
        this.filteredRooms = rooms;
        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error searching rooms:', err);
        this.error = 'Search failed. Please try again.';
        this.loading = false;
        // Fallback to client-side filtering
        this.applyClientSideFilters();
        this.cd.detectChanges();
      }
    });
  }

  private applyClientSideFilters(): void {
    let filtered = [...this.allRooms];

    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(room =>
        room.name.toLowerCase().includes(query) ||
        room.type.toLowerCase().includes(query)
      );
    }

    if (this.filters.capacity) {
      filtered = filtered.filter(room => room.capacity >= this.filters.capacity!);
    }

    if (this.filters.room_type) {
      filtered = filtered.filter(room => room.type === this.filters.room_type);
    }

    this.filteredRooms = filtered;
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.filters = {
      city: '',
      capacity: null,
      room_type: ''
    };
    this.filteredRooms = null;
  }

  viewRoomDetails(room: Room): void {
    // Navigate to room details page - we'll create a route for this
    this.router.navigate(['/customer/rooms', room.id]);
  }
}
