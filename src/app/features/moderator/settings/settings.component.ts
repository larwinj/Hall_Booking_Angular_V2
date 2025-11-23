import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-moderator-settings',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">Settings</h1><p>Moderator settings page</p></div>`,
  styleUrls: []
})
export class SettingsComponent {}
