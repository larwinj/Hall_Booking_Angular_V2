import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-venue-rooms',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">Venue Rooms</h1><p>Venue rooms management page</p></div>`,
  styleUrls: []
})
export class VenueRoomsComponent {}
