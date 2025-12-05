import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { VenueService, Venue, Room } from '../../../core/services/venue.service';
import { AuthService } from '../../../core/services/auth.service';
import { BookingService, Booking } from '../../../core/services/booking.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-moderator-venues',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, ButtonComponent],
  template: `
    <div class="p-6 bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">My Venues</h1>
            <p class="text-gray-600 mt-1">Manage your venue details and rooms</p>
          </div>
        </div>
      </div>

      <!-- Venues Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div *ngFor="let venue of venues" class="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
          <!-- Venue Header -->
          <div class="bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white">
            <h3 class="text-xl font-bold">{{ venue.name }}</h3>
            <p class="text-purple-100 text-sm">{{ venue.city }}, {{ venue.state }}</p>
          </div>

          <!-- Venue Details -->
          <div class="p-6">
            <div class="mb-4 space-y-2">
              <p><strong>Address:</strong> {{ venue.address }}, {{ venue.postal_code }}</p>
              <p><strong>Country:</strong> {{ venue.country }}</p>
              <p *ngIf="venue.description" class="text-gray-600">{{ venue.description }}</p>
            </div>

            <!-- Venue Stats -->
            <div class="grid grid-cols-3 gap-3 mb-4 py-3 border-t border-gray-200">
              <div class="text-center">
                <p class="text-2xl font-bold text-purple-600">{{ getRoomsCount(venue.id!) }}</p>
                <p class="text-xs text-gray-600">Rooms</p>
              </div>
              <div class="text-center">
                <p class="text-2xl font-bold text-blue-600">{{ getVenueBookings(venue.id!) }}</p>
                <p class="text-xs text-gray-600">Bookings</p>
              </div>
              <div class="text-center">
                <p class="text-2xl font-bold text-green-600">$ {{ formatCurrency(getVenueRevenue(venue.id!)) }}</p>
                <p class="text-xs text-gray-600">Revenue</p>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex gap-2 pt-3 border-t border-gray-200">
              <app-button 
                variant="primary" 
                size="sm"
                [fullWidth]="true"
                (click)="openEditModal(venue)">
                Edit
              </app-button>
              <app-button 
                variant="outline" 
                size="sm"
                [fullWidth]="true"
                (click)="manageRooms(venue.id!)">
                <i class="fas fa-plus mr-2"></i> Add Room
              </app-button>
              <app-button 
                variant="secondary" 
                size="sm"
                [fullWidth]="true"
                (click)="deleteVenue(venue.id!)">
                Delete
              </app-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Rooms Section -->
      <div class="bg-white rounded-xl shadow-lg overflow-hidden" *ngIf="selectedVenueId">
        <div class="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
          <div class="flex justify-between items-center">
            <h2 class="text-2xl font-bold">Rooms for {{ getSelectedVenueName() }}</h2>
            <app-button 
              variant="secondary" 
              size="sm"
              (click)="openRoomModal(null)">
              <i class="fas fa-plus mr-2"></i> Add Room
            </app-button>
          </div>
        </div>

        <div class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6" *ngIf="rooms.length > 0; else noRooms">
            <div *ngFor="let room of rooms" class="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-400 transition-colors">
              <h4 class="text-lg font-bold text-gray-900">{{ room.name }}</h4>
              <p class="text-sm text-gray-600 mb-3">{{ room.type }}</p>
              
              <div class="grid grid-cols-2 gap-2 mb-3 text-sm">
                <div>
                  <p class="text-gray-600">Capacity</p>
                  <p class="font-bold">{{ room.capacity }} people</p>
                </div>
                <div>
                  <p class="text-gray-600">Rate</p>
                  <p class="font-bold">{{ room.rate_per_hour }}/hr</p>
                </div>
              </div>

              <div class="mb-3">
                <p class="text-xs text-gray-600 mb-1">Amenities:</p>
                <div class="flex flex-wrap gap-1">
                  <span *ngFor="let amenity of room.amenities" class="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                    {{ amenity }}
                  </span>
                </div>
              </div>

              <div class="flex gap-2">
                <app-button 
                  variant="primary" 
                  size="sm"
                  [fullWidth]="true"
                  (click)="openRoomModal(room)">
                  Edit
                </app-button>
                <app-button 
                  variant="secondary" 
                  size="sm"
                  [fullWidth]="true"
                  (click)="deleteRoom(room.id!)">
                  Delete
                </app-button>
              </div>
            </div>
          </div>
          <ng-template #noRooms>
            <div class="text-center py-8 text-gray-500">
              <i class="fas fa-inbox text-4xl mb-4"></i>
              <p>No rooms added yet. Click "Add Room" to get started.</p>
            </div>
          </ng-template>
        </div>
      </div>

      <!-- Edit Modal -->
      <div *ngIf="showEditModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div class="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white flex justify-between items-center sticky top-0">
            <h3 class="text-xl font-bold">{{ editingVenue ? 'Edit Venue' : 'Add New Venue' }}</h3>
            <button (click)="closeModal()" class="text-2xl">&times;</button>
          </div>
          <form [formGroup]="venueForm" (ngSubmit)="saveVenue()" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Name</label>
              <input 
                formControlName="name" 
                type="text" 
                placeholder="Venue name"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Address</label>
              <input 
                formControlName="address" 
                type="text" 
                placeholder="Street address"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">City</label>
                <input 
                  formControlName="city" 
                  type="text" 
                  placeholder="City"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
              </div>
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">State</label>
                <input 
                  formControlName="state" 
                  type="text" 
                  placeholder="State"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">Country</label>
                <input 
                  formControlName="country" 
                  type="text" 
                  placeholder="Country"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
              </div>
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">Postal Code</label>
                <input 
                  formControlName="postal_code" 
                  type="text" 
                  placeholder="Postal Code"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
              </div>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Description</label>
              <textarea 
                formControlName="description" 
                placeholder="Venue description"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              ></textarea>
            </div>
            <div class="flex gap-3 pt-4">
              <app-button 
                variant="primary" 
                [fullWidth]="true"
                type="submit"
                [disabled]="!venueForm.valid">
                Save Venue
              </app-button>
              <app-button 
                variant="outline" 
                [fullWidth]="true"
                type="button"
                (click)="closeModal()">
                Cancel
              </app-button>
            </div>
          </form>
        </div>
      </div>

      <!-- Room Modal -->
      <div *ngIf="showRoomModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div class="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white flex justify-between items-center sticky top-0">
            <h3 class="text-xl font-bold">{{ editingRoom ? 'Edit Room' : 'Add New Room' }}</h3>
            <button (click)="closeRoomModal()" class="text-2xl">&times;</button>
          </div>
          <form [formGroup]="roomForm" (ngSubmit)="saveRoom()" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Room Name</label>
              <input 
                formControlName="name" 
                type="text" 
                placeholder="e.g., Grand Ballroom"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Room Type</label>
              <select 
                formControlName="type"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Select Type</option>
                <option value="Ballroom">Ballroom</option>
                <option value="Conference Room">Conference Room</option>
                <option value="Banquet Hall">Banquet Hall</option>
                <option value="Party Hall">Party Hall</option>
                <option value="Wedding Hall">Wedding Hall</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">Capacity</label>
                <input 
                  formControlName="capacity" 
                  type="number" 
                  placeholder="50"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
              </div>
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">Rate/Hour ($)</label>
                <input 
                  formControlName="rate_per_hour" 
                  type="number" 
                  placeholder="100"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
              </div>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Amenities (comma separated)</label>
              <input 
                formControlName="amenities" 
                type="text" 
                placeholder="WiFi, AC, Projector"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Description</label>
              <textarea 
                formControlName="description" 
                placeholder="Room description"
                rows="2"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              ></textarea>
            </div>
            <div class="flex gap-3 pt-4">
              <app-button 
                variant="primary" 
                [fullWidth]="true"
                type="submit"
                [disabled]="!roomForm.valid">
                Save Room
              </app-button>
              <app-button 
                variant="outline" 
                [fullWidth]="true"
                type="button"
                (click)="closeRoomModal()">
                Cancel
              </app-button>
            </div>
          </form>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="isLoading" class="text-center py-8">
        <p class="text-gray-500">Loading venues...</p>
      </div>

      <!-- Empty State -->
      <div *ngIf="!isLoading && venues.length === 0" class="text-center py-8">
        <p class="text-gray-500">No venues assigned. Contact administrator to assign a venue.</p>
      </div>
    </div>
  `,
  styleUrls: []
})
export class VenuesComponent implements OnInit {
  venues: Venue[] = [];
  rooms: Room[] = [];
  showEditModal = false;
  showRoomModal = false;
  editingVenue: Venue | null = null;
  editingRoom: Room | null = null;
  selectedVenueId: number | null = null;
  venueForm!: FormGroup;
  roomForm!: FormGroup;
  isLoading = true;
  bookingsList: Booking[] = [];
  currentUser: User | null = null;

  constructor(
    private venueService: VenueService,
    private authService: AuthService,
    private bookingService: BookingService,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef
  ) {
    this.initializeForms();
  }

  ngOnInit(): void {
    // Get current user to fetch their assigned venue
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user && user.assigned_venue_id) {
        this.loadUserVenue();
      } else {
        this.isLoading = false;
        this.cd.detectChanges();
      }
    });
  }

  initializeForms(): void {
    this.venueForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      address: ['', [Validators.required]],
      city: ['', [Validators.required]],
      state: ['', [Validators.required]],
      country: ['', [Validators.required]],
      postal_code: ['', [Validators.required]],
      description: ['']
    });

    this.roomForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      type: ['', Validators.required],
      capacity: [null, [Validators.required, Validators.min(1)]],
      rate_per_hour: [null, [Validators.required, Validators.min(0)]],
      amenities: [''],
      description: ['']
    });
  }

  loadUserVenue(): void {
    this.isLoading = true;
    this.cd.detectChanges();
    if (!this.currentUser || !this.currentUser.assigned_venue_id) {
      this.isLoading = false;
      this.cd.detectChanges();
      return;
    }

    this.venueService.getVenue(this.currentUser.assigned_venue_id).subscribe({
      next: (data) => {
        this.venues = [data];
        // Auto-load rooms for this venue
        this.manageRooms(data.id!);
        this.isLoading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading venue:', err);
        this.isLoading = false;
        this.cd.detectChanges();
      }
    });
  }

  openEditModal(venue: Venue | null): void {
    this.editingVenue = venue;
    if (venue) {
      this.venueForm.patchValue({
        name: venue.name,
        address: venue.address,
        city: venue.city,
        state: venue.state,
        country: venue.country,
        postal_code: venue.postal_code,
        description: venue.description
      });
    } else {
      this.venueForm.reset();
    }
    this.showEditModal = true;
    this.cd.detectChanges();
  }

  closeModal(): void {
    this.showEditModal = false;
    this.editingVenue = null;
    this.venueForm.reset();
    this.cd.detectChanges();
  }

  saveVenue(): void {
    if (!this.venueForm.valid) return;

    const formValue = this.venueForm.value;

    if (this.editingVenue) {
      this.venueService.updateVenue(this.editingVenue.id!, formValue).subscribe({
        next: () => {
          this.loadUserVenue();
          this.closeModal();
          alert('Venue updated successfully!');
        },
        error: (err) => {
          console.error('Error updating venue:', err);
          const errorMessage = err.error?.detail || 'Failed to update venue';
          alert(errorMessage);
        }
      });
    }
  }

  deleteVenue(venueId: number): void {
    if (confirm('Are you sure you want to delete this venue?')) {
      this.venueService.deleteVenue(venueId).subscribe({
        next: () => {
          this.loadUserVenue();
          alert('Venue deleted successfully!');
        },
        error: (err) => {
          console.error('Error deleting venue:', err);
          const errorMessage = err.error?.detail || 'Failed to delete venue';
          alert(errorMessage);
        }
      });
    }
  }

  manageRooms(venueId: number): void {
    this.selectedVenueId = venueId;
    this.venueService.getRoomsByVenue(venueId).subscribe({
      next: (data) => {
        this.rooms = data;
        // Load bookings for all rooms in this venue
        this.loadVenueBookings();
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading rooms:', err);
      }
    });
  }

  loadVenueBookings(): void {
    // Get all bookings (moderator can access all bookings for their venue)
    this.bookingService.getAllBookings().subscribe({
      next: (data) => {
        // Filter bookings for this moderator's venue rooms
        this.bookingsList = data;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading bookings:', err);
      }
    });
  }

  getSelectedVenueName(): string {
    return this.venues.find(v => v.id === this.selectedVenueId)?.name || '';
  }

  openRoomModal(room: Room | null): void {
    this.editingRoom = room;
    if (room) {
      this.roomForm.patchValue({
        name: room.name,
        type: room.type,
        capacity: room.capacity,
        rate_per_hour: room.rate_per_hour,
        amenities: room.amenities ? room.amenities.join(', ') : '',
        description: room.description
      });
    } else {
      this.roomForm.reset();
    }
    this.showRoomModal = true;
    this.cd.detectChanges();
  }

  closeRoomModal(): void {
    this.showRoomModal = false;
    this.editingRoom = null;
    this.roomForm.reset();
    this.cd.detectChanges();
  }

  saveRoom(): void {
    if (!this.roomForm.valid || !this.selectedVenueId) {
      console.log('Form invalid or no venue selected', {
        valid: this.roomForm.valid,
        venueId: this.selectedVenueId,
        errors: this.roomForm.errors,
        formValue: this.roomForm.value
      });
      return;
    }

    const formData = new FormData();
    formData.append('venue_id', this.selectedVenueId.toString());
    formData.append('name', this.roomForm.value.name);
    formData.append('type', this.roomForm.value.type);
    formData.append('capacity', this.roomForm.value.capacity.toString());
    formData.append('rate_per_hour', this.roomForm.value.rate_per_hour.toString());
    formData.append('description', this.roomForm.value.description || '');
    const amenities = this.roomForm.value.amenities ?
      this.roomForm.value.amenities.split(',').map((a: string) => a.trim()).filter((a: string) => a.length > 0)
      : [];

    amenities.forEach((amenity: string) => {
      formData.append('amenities', amenity);
    });

    // Debug logging
    console.log('Sending room data:', {
      venue_id: this.selectedVenueId,
      name: this.roomForm.value.name,
      type: this.roomForm.value.type,
      capacity: this.roomForm.value.capacity,
      rate_per_hour: this.roomForm.value.rate_per_hour,
      amenities: amenities,
      description: this.roomForm.value.description
    });

    if (this.editingRoom) {
      // Backend expects FormData for updates too, as it handles file uploads
      this.venueService.updateRoom(this.editingRoom.id!, formData).subscribe({
        next: () => {
          this.manageRooms(this.selectedVenueId!);
          this.closeRoomModal();
          alert('Room updated successfully!');
        },
        error: (err) => {
          console.error('Error updating room:', err);
          console.error('Full error object:', JSON.stringify(err, null, 2));
          let errorMessage = 'Failed to update room';
          if (err.error?.detail) {
            if (Array.isArray(err.error.detail)) {
              errorMessage = err.error.detail.map((e: any) => `${e.loc?.join('.')}: ${e.msg}`).join('\n');
            } else if (typeof err.error.detail === 'object') {
              errorMessage = JSON.stringify(err.error.detail);
            } else {
              errorMessage = err.error.detail;
            }
          }
          alert(errorMessage);
        }
      });
    } else {
      this.venueService.createRoom(formData).subscribe({
        next: () => {
          this.manageRooms(this.selectedVenueId!);
          this.closeRoomModal();
          alert('Room created successfully!');
        },
        error: (err) => {
          console.error('Error creating room:', err);
          console.error('Full error object:', JSON.stringify(err, null, 2));
          let errorMessage = 'Failed to create room';
          if (err.error?.detail) {
            if (Array.isArray(err.error.detail)) {
              errorMessage = err.error.detail.map((e: any) => `${e.loc?.join('.')}: ${e.msg}`).join('\n');
            } else if (typeof err.error.detail === 'object') {
              errorMessage = JSON.stringify(err.error.detail);
            } else {
              errorMessage = err.error.detail;
            }
          }
          alert(errorMessage);
        }
      });
    }
  }

  deleteRoom(roomId: number): void {
    if (confirm('Are you sure you want to delete this room?')) {
      this.venueService.deleteRoom(roomId).subscribe({
        next: () => {
          if (this.selectedVenueId) {
            this.manageRooms(this.selectedVenueId);
          }
          alert('Room deleted successfully!');
        },
        error: (err) => {
          console.error('Error deleting room:', err);
          const errorMessage = err.error?.detail || 'Failed to delete room';
          alert(errorMessage);
        }
      });
    }
  }

  getRoomsCount(venueId: number): number {
    return this.rooms.filter(r => r.venue_id === venueId).length;
  }

  getVenueBookings(venueId: number): number {
    // Count bookings from rooms of this venue
    return this.bookingsList.filter(b => {
      const room = this.rooms.find(r => r.id === b.room_id);
      return room && room.venue_id === venueId;
    }).length;
  }

  getVenueRevenue(venueId: number): number {
    // Sum revenue from bookings in this venue's rooms
    return this.bookingsList
      .filter(b => {
        const room = this.rooms.find(r => r.id === b.room_id);
        return room && room.venue_id === venueId;
      })
      .reduce((sum, b) => sum + (b.total_cost || 0), 0);
  }

  formatCurrency(value: number): string {
    return value.toFixed(0);
  }
}
