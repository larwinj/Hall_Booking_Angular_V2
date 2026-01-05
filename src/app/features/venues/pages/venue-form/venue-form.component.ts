import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-venue-form',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">Add/Edit Venue</h1><p>Venue form page</p></div>`,
  styleUrls: []
})
export class VenueFormComponent {}
