import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-customer-venues',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mx-auto py-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-6">Browse Venues</h1>
      <p class="text-gray-600">Find the perfect venue for your event.</p>
      <!-- TODO: Implement customer venue browsing -->
    </div>
  `,
  styleUrls: []
})
export class VenuesComponent {}