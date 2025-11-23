import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="container mx-auto py-8"><h1 class="text-3xl font-bold">Profile</h1><p>User profile page</p></div>`,
  styleUrls: []
})
export class ProfileComponent {}
