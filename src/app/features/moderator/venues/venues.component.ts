import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-moderator-venues',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">My Venues</h1><p>Moderator venues page</p></div>`,
  styleUrls: []
})
export class VenuesComponent {}
