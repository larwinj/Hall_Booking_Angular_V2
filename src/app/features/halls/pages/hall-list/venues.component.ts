import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { VenueService, Venue, Room } from '../../../../core/services/venue.service';
import { SearchService } from '../../../venues/services/search.service';
import { RoomService } from '../../services/room.service';
import { LoadingComponent } from '../../../../shared/components/loading/loading.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { ChatWidgetComponent } from '../../../../shared/components/chat-widget/chat-widget.component';
import { ChatService, RoomResult } from '../../../../core/services/chat.service';
import { VenueStateService } from '../../../../core/services/venue-state.service';

@Component({
  selector: 'app-customer-venues',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, LoadingComponent, ButtonComponent, ChatWidgetComponent],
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
export class VenuesComponent implements OnInit, OnDestroy {
  private chatSubscription!: Subscription;
  private stateSubscription!: Subscription;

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
    private chatService: ChatService,
    private venueStateService: VenueStateService,
    private router: Router,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    // First restore any saved state
    this.restoreState();

    // Then load all rooms
    this.loadAllRooms();

    // Subscribe to AI results and state changes
    this.subscribeToAIResults();
    this.subscribeToStateChanges();
  }

  ngOnDestroy(): void {
    if (this.chatSubscription) {
      this.chatSubscription.unsubscribe();
    }
    if (this.stateSubscription) {
      this.stateSubscription.unsubscribe();
    }
  }

  /**
   * Restore saved state when navigating back to this page
   */
  private restoreState(): void {
    const state = this.venueStateService.getState();
    if (state.filteredRooms !== null) {
      this.filteredRooms = state.filteredRooms;
    }
    this.searchQuery = state.searchQuery;
    this.filters = { ...state.filters };
  }

  /**
   * Subscribe to state changes from the state service
   */
  private subscribeToStateChanges(): void {
    this.stateSubscription = this.venueStateService.state$.subscribe(state => {
      // Only update if there's a meaningful change
      if (state.filteredRooms !== this.filteredRooms) {
        this.filteredRooms = state.filteredRooms;
        this.cd.detectChanges();
      }
    });
  }

  /**
   * Subscribe to room results from AI chat
   * When AI returns filtered rooms, update the UI and persist to state
   */
  private subscribeToAIResults(): void {
    this.chatSubscription = this.chatService.roomResults$.subscribe(rooms => {
      if (rooms && rooms.length > 0) {
        // Map RoomResult to Room format
        const mappedRooms = rooms.map(r => ({
          id: r.id,
          name: r.name,
          venue_id: r.venue_id,
          venue_name: r.venue_name,
          capacity: r.capacity,
          rate_per_hour: r.rate_per_hour,
          type: r.type,
          amenities: r.amenities,
          description: r.description,
          room_images: r.room_images,
          status: r.status
        } as Room));

        // Update local state
        this.filteredRooms = mappedRooms;

        // Persist to state service for navigation persistence
        this.venueStateService.setFilteredRooms(mappedRooms, true);

        this.cd.detectChanges();
      }
    });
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

      // Persist search query and results to state
      this.venueStateService.setSearchQuery(this.searchQuery);
      this.venueStateService.setFilteredRooms(this.filteredRooms, false);
    } else {
      this.filteredRooms = null;
      this.venueStateService.setSearchQuery('');
      this.venueStateService.setFilteredRooms(null, false);
    }
  }

  applyFilters(): void {
    // Use server-side filtering if any filters are applied
    const hasFilters = this.filters.capacity || this.filters.room_type || this.searchQuery;

    if (!hasFilters) {
      this.filteredRooms = null;
      this.venueStateService.clearFilters();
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

        // Persist to state
        this.venueStateService.setFilters(this.filters);
        this.venueStateService.setSearchQuery(this.searchQuery);
        this.venueStateService.setFilteredRooms(rooms, false);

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

    // Persist to state
    this.venueStateService.setFilteredRooms(filtered, false);
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.filters = {
      city: '',
      capacity: null,
      room_type: ''
    };
    this.filteredRooms = null;

    // Clear persisted state
    this.venueStateService.clearFilters();
  }

  viewRoomDetails(room: Room): void {
    // Navigate to room details page - state is preserved by the service
    this.router.navigate(['/customer/rooms', room.id]);
  }
}
