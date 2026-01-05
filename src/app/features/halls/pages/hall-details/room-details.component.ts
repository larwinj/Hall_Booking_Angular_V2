import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { RoomService } from '../../services/room.service';
import { VenueService, Venue } from '../../../../core/services/venue.service';
import { ReviewService } from '../../../../core/services/review.service';
import { Room, Addon } from '../../../../core/models/room.model';
import { Review } from '../../../../core/models/review.model';
import { LoadingComponent } from '../../../../shared/components/loading/loading.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';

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
  reviews: Review[] = [];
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

  get averageRating(): string {
    if (!this.reviews || this.reviews.length === 0) return '0.0';
    const sum = this.reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / this.reviews.length).toFixed(1);
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService,
    private venueService: VenueService,
    private reviewService: ReviewService,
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

        // Load reviews
        this.loadReviews(room.id!);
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

  loadReviews(roomId: number): void {
    console.log('Loading reviews for room ID:', roomId);
    this.reviewService.getReviewsByRoom(roomId).subscribe({
      next: (reviews) => {
        console.log('Reviews loaded successfully:', reviews);
        this.reviews = reviews;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading reviews:', err);
        // Don't show error for reviews, just log it
        this.reviews = [];
        this.cd.detectChanges();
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

  // Helper method to generate star array for rating display
  getStarArray(rating: number): { filled: boolean }[] {
    const stars = [];
    const fullStars = Math.floor(rating);
    for (let i = 0; i < 5; i++) {
      stars.push({ filled: i < fullStars });
    }
    return stars;
  }

  // Helper method to format review date as relative time
  getRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} ${months === 1 ? 'month' : 'months'} ago`;
    } else {
      const years = Math.floor(diffDays / 365);
      return `${years} ${years === 1 ? 'year' : 'years'} ago`;
    }
  }

  goBack(): void {
    this.router.navigate(['/customer/venues']);
  }
}
