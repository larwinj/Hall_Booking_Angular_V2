import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">Booking Management</h1><p>Admin bookings page</p></div>`,
  styleUrls: []
})
export class BookingsComponent {}
