import { createReducer, on } from '@ngrx/store';
import { Booking } from '../../../core/models/booking.model';
import * as BookingActions from './booking.actions';

export interface BookingState {
    bookings: Booking[];
    loading: boolean;
    loaded: boolean; // Track if data has been loaded
    error: string | null;
}

export const initialState: BookingState = {
    bookings: [],
    loading: false,
    loaded: false, // Initially not loaded
    error: null
};

export const bookingReducer = createReducer(
    initialState,
    on(BookingActions.loadBookings, (state) => ({
        ...state,
        loading: true,
        error: null
    })),
    on(BookingActions.loadBookingsSuccess, (state, { bookings }) => ({
        ...state,
        bookings,
        loading: false,
        loaded: true // Mark as loaded after successful fetch
    })),
    on(BookingActions.loadBookingsFailure, (state, { error }) => ({
        ...state,
        error,
        loading: false
    })),
    on(BookingActions.refreshBookings, (state) => ({
        ...state,
        loaded: false, // Reset loaded flag to force refetch
        loading: true,
        error: null
    })),
    on(BookingActions.clearBookings, () => initialState) // Reset to initial state on logout
);
