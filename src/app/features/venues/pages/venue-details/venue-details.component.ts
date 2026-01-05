import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-venue-details',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="container mx-auto py-8"><h1 class="text-3xl font-bold">Venue Details</h1><p>Venue details page</p></div>`,
  styleUrls: []
})
export class VenueDetailsComponent {}
