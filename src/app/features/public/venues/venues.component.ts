import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-public-venues',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mx-auto py-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-6">Available Venues</h1>
      <p class="text-gray-600">Browse all available venues for your events.</p>
      <!-- TODO: Implement venue listing -->
    </div>
  `,
  styleUrls: []
})
export class VenuesComponent {}