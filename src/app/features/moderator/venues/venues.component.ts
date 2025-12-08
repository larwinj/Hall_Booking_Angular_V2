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
  templateUrl: './venues.html',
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
