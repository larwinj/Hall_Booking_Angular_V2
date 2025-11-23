import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-venues',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">Venue Management</h1><p>Admin venues page</p></div>`,
  styleUrls: []
})
export class VenuesComponent {}
