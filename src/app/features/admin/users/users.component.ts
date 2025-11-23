import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="p-6"><h1 class="text-3xl font-bold">User Management</h1><p>Admin users page</p></div>`,
  styleUrls: []
})
export class UsersComponent {}
