import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="container mx-auto py-8"><h1 class="text-3xl font-bold">Book Venue</h1><p>Booking form page</p></div>`,
  styleUrls: []
})
export class BookingFormComponent {}
