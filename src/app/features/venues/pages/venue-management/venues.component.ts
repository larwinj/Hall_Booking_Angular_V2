import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { VenueService, Venue, Room } from '../../../../core/services/venue.service';
import { AuthService } from '../../../auth/services/auth.service';

import { Booking, BookingService } from '../../../bookings/services/booking.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { User } from '../../../../core/models/user.model';

interface NotificationModal {
  show: boolean;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
}

interface ConfirmModal {
  show: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  processing: boolean;
}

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

  // Notification Modal
  notification: NotificationModal = {
    show: false,
    type: 'success',
    title: '',
    message: ''
  };

  // Confirmation Modal
  confirmModal: ConfirmModal = {
    show: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    onConfirm: () => { },
    processing: false
  };

  // Processing flags to prevent double-clicks
  isSavingVenue = false;
  isSavingRoom = false;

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

  // Notification Modal Methods
  showNotification(type: 'success' | 'error' | 'warning' | 'info', title: string, message: string): void {
    this.notification = { show: true, type, title, message };
    this.cd.detectChanges();
  }

  closeNotification(): void {
    this.notification.show = false;
    this.cd.detectChanges();
  }

  // Confirmation Modal Methods
  showConfirmation(title: string, message: string, onConfirm: () => void, confirmText = 'Delete', cancelText = 'Cancel'): void {
    this.confirmModal = {
      show: true,
      title,
      message,
      confirmText,
      cancelText,
      onConfirm,
      processing: false
    };
    this.cd.detectChanges();
  }

  closeConfirmModal(): void {
    if (!this.confirmModal.processing) {
      this.confirmModal.show = false;
      this.cd.detectChanges();
    }
  }

  executeConfirm(): void {
    if (this.confirmModal.processing) return;
    this.confirmModal.processing = true;
    this.cd.detectChanges();
    this.confirmModal.onConfirm();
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
    if (!this.venueForm.valid || this.isSavingVenue) return;

    this.isSavingVenue = true;
    const formValue = this.venueForm.value;

    if (this.editingVenue) {
      this.venueService.updateVenue(this.editingVenue.id!, formValue).subscribe({
        next: () => {
          this.loadUserVenue();
          this.closeModal();
          this.isSavingVenue = false;
          this.showNotification('success', 'Success', 'Venue updated successfully!');
        },
        error: (err) => {
          console.error('Error updating venue:', err);
          this.isSavingVenue = false;
          const errorMessage = err.error?.detail || 'Failed to update venue';
          this.showNotification('error', 'Error', errorMessage);
        }
      });
    }
  }

  deleteVenue(venueId: number): void {
    this.showConfirmation(
      'Delete Venue',
      'Are you sure you want to delete this venue? This action cannot be undone.',
      () => {
        this.venueService.deleteVenue(venueId).subscribe({
          next: () => {
            this.confirmModal.show = false;
            this.confirmModal.processing = false;
            this.loadUserVenue();
            this.showNotification('success', 'Success', 'Venue deleted successfully!');
          },
          error: (err) => {
            console.error('Error deleting venue:', err);
            this.confirmModal.show = false;
            this.confirmModal.processing = false;
            const errorMessage = err.error?.detail || 'Failed to delete venue';
            this.showNotification('error', 'Error', errorMessage);
          }
        });
      }
    );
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
    if (!this.roomForm.valid || !this.selectedVenueId || this.isSavingRoom) {
      console.log('Form invalid or no venue selected', {
        valid: this.roomForm.valid,
        venueId: this.selectedVenueId,
        errors: this.roomForm.errors,
        formValue: this.roomForm.value
      });
      return;
    }

    this.isSavingRoom = true;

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
          this.isSavingRoom = false;
          this.showNotification('success', 'Success', 'Room updated successfully!');
        },
        error: (err) => {
          console.error('Error updating room:', err);
          console.error('Full error object:', JSON.stringify(err, null, 2));
          this.isSavingRoom = false;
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
          this.showNotification('error', 'Error', errorMessage);
        }
      });
    } else {
      this.venueService.createRoom(formData).subscribe({
        next: () => {
          this.manageRooms(this.selectedVenueId!);
          this.closeRoomModal();
          this.isSavingRoom = false;
          this.showNotification('success', 'Success', 'Room created successfully!');
        },
        error: (err) => {
          console.error('Error creating room:', err);
          console.error('Full error object:', JSON.stringify(err, null, 2));
          this.isSavingRoom = false;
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
          this.showNotification('error', 'Error', errorMessage);
        }
      });
    }
  }

  deleteRoom(roomId: number): void {
    this.showConfirmation(
      'Delete Room',
      'Are you sure you want to delete this room? All associated bookings will also be removed.',
      () => {
        this.venueService.deleteRoom(roomId).subscribe({
          next: () => {
            this.confirmModal.show = false;
            this.confirmModal.processing = false;
            if (this.selectedVenueId) {
              this.manageRooms(this.selectedVenueId);
            }
            this.showNotification('success', 'Success', 'Room deleted successfully!');
          },
          error: (err) => {
            console.error('Error deleting room:', err);
            this.confirmModal.show = false;
            this.confirmModal.processing = false;
            const errorMessage = err.error?.detail || 'Failed to delete room';
            this.showNotification('error', 'Error', errorMessage);
          }
        });
      }
    );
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

  // Track which room is being toggled to prevent double-clicks
  private togglingRoomId: number | null = null;

  toggleRoomStatus(room: Room): void {
    if (this.togglingRoomId === room.id) return; // Prevent double-click

    this.togglingRoomId = room.id!;

    this.venueService.toggleRoomStatus(room.id!).subscribe({
      next: (response) => {
        // Update local room status
        room.status = response.status;
        this.togglingRoomId = null;
        this.showNotification(
          'success',
          'Status Updated',
          `Room is now ${response.status ? 'available' : 'unavailable'} for booking`
        );
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error toggling room status:', err);
        this.togglingRoomId = null;
        const errorMessage = err.error?.detail || 'Failed to update room status';
        this.showNotification('error', 'Error', errorMessage);
      }
    });
  }

  isTogglingRoom(roomId: number): boolean {
    return this.togglingRoomId === roomId;
  }

  formatCurrency(value: number): string {
    return value.toFixed(0);
  }
}
