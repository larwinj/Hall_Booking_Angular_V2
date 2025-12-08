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
  templateUrl: './venues.html',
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
