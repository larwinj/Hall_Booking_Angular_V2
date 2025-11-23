import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-moderator-bookings',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">Venue Bookings</h1><p>Moderator bookings page</p></div>`,
  styleUrls: []
})
export class BookingsComponent {}
