import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">System Settings</h1><p>Admin settings page</p></div>`,
  styleUrls: []
})
export class SettingsComponent {}
