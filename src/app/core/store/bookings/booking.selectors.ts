import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BookingState } from './booking.reducer';

export const selectBookingState = createFeatureSelector<BookingState>('bookings');

export const selectAllBookings = createSelector(
    selectBookingState,
    (state: BookingState) => state.bookings
);

export const selectBookingsLoading = createSelector(
    selectBookingState,
    (state: BookingState) => state.loading
);

export const selectBookingsError = createSelector(
    selectBookingState,
    (state: BookingState) => state.error
);

export const selectBookingsLoaded = createSelector(
    selectBookingState,
    (state: BookingState) => state.loaded
);
