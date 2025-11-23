import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-revenue',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">Revenue Reports</h1><p>Revenue page</p></div>`,
  styleUrls: []
})
export class RevenueComponent {}
