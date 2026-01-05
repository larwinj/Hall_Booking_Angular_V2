import { createAction, props } from '@ngrx/store';
import { Booking } from '../../../core/models/booking.model';

export const loadBookings = createAction(
    '[Bookings Page] Load Bookings'
);

export const loadBookingsSuccess = createAction(
    '[Bookings API] Load Bookings Success',
    props<{ bookings: Booking[] }>()
);

export const loadBookingsFailure = createAction(
    '[Bookings API] Load Bookings Failure',
    props<{ error: string }>()
);

export const refreshBookings = createAction(
    '[Bookings Page] Refresh Bookings'
);

export const clearBookings = createAction(
    '[Auth] Clear Bookings on Logout'
);
