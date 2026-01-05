import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Room } from './venue.service';

export interface VenueFilterState {
    filteredRooms: Room[] | null;
    searchQuery: string;
    filters: {
        city: string;
        capacity: number | null;
        room_type: string;
    };
    isFromAI: boolean;  // Whether the filter was applied by AI
}

/**
 * Service to manage venue page state across navigation.
 * Persists filtered rooms when navigating away and back to the page.
 */
@Injectable({
    providedIn: 'root'
})
export class VenueStateService {
    private initialState: VenueFilterState = {
        filteredRooms: null,
        searchQuery: '',
        filters: {
            city: '',
            capacity: null,
            room_type: ''
        },
        isFromAI: false
    };

    private stateSubject = new BehaviorSubject<VenueFilterState>(this.initialState);

    // Observable for components to subscribe to
    state$ = this.stateSubject.asObservable();

    /**
     * Get current state snapshot
     */
    getState(): VenueFilterState {
        return this.stateSubject.getValue();
    }

    /**
     * Update filtered rooms (from AI or manual filter)
     */
    setFilteredRooms(rooms: Room[] | null, isFromAI: boolean = false): void {
        const currentState = this.getState();
        this.stateSubject.next({
            ...currentState,
            filteredRooms: rooms,
            isFromAI: isFromAI
        });
    }

    /**
     * Update search query
     */
    setSearchQuery(query: string): void {
        const currentState = this.getState();
        this.stateSubject.next({
            ...currentState,
            searchQuery: query
        });
    }

    /**
     * Update filters
     */
    setFilters(filters: Partial<VenueFilterState['filters']>): void {
        const currentState = this.getState();
        this.stateSubject.next({
            ...currentState,
            filters: {
                ...currentState.filters,
                ...filters
            },
            isFromAI: false  // Manual filter resets AI flag
        });
    }

    /**
     * Clear all filters and reset to initial state
     */
    clearFilters(): void {
        this.stateSubject.next(this.initialState);
    }

    /**
     * Check if there are active filters
     */
    hasActiveFilters(): boolean {
        const state = this.getState();
        return state.filteredRooms !== null ||
            state.searchQuery !== '' ||
            state.filters.capacity !== null ||
            state.filters.room_type !== '';
    }
}
