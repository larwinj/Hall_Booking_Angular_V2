import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">Reports & Analytics</h1><p>Reports page</p></div>`,
  styleUrls: []
})
export class ReportsComponent {}
