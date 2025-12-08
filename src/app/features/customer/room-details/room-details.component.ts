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
  templateUrl: './room-details.html',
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
