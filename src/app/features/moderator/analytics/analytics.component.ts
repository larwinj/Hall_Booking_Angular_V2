import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">Analytics</h1><p>Analytics page</p></div>`,
  styleUrls: []
})
export class AnalyticsComponent {}
