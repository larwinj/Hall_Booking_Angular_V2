import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, mergeMap, catchError, filter, withLatestFrom } from 'rxjs/operators';
import { BookingService } from '../../services/booking.service';
import * as BookingActions from './booking.actions';
import { selectBookingsLoaded } from './booking.selectors';

@Injectable()
export class BookingEffects {
    private actions$ = inject(Actions);
    private bookingService = inject(BookingService);
    private store = inject(Store);

    loadBookings$ = createEffect(() =>
        this.actions$.pipe(
            ofType(BookingActions.loadBookings),
            withLatestFrom(this.store.select(selectBookingsLoaded)),
            filter(([action, loaded]) => !loaded), // Only proceed if not already loaded
            mergeMap(() =>
                this.bookingService.getMyBookings().pipe(
                    map(bookings => BookingActions.loadBookingsSuccess({ bookings })),
                    catchError(error => {
                        const errorMessage = error.error?.detail || error.message || 'Failed to load bookings';
                        return of(BookingActions.loadBookingsFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    refreshBookings$ = createEffect(() =>
        this.actions$.pipe(
            ofType(BookingActions.refreshBookings),
            mergeMap(() =>
                this.bookingService.getMyBookings().pipe(
                    map(bookings => BookingActions.loadBookingsSuccess({ bookings })),
                    catchError(error => {
                        const errorMessage = error.error?.detail || error.message || 'Failed to refresh bookings';
                        return of(BookingActions.loadBookingsFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );
}
