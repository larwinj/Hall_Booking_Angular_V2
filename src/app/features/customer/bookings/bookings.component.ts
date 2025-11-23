import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-customer-bookings',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="container mx-auto py-8"><h1 class="text-3xl font-bold">My Bookings</h1><p>Customer bookings page</p></div>`,
  styleUrls: []
})
export class BookingsComponent {}
