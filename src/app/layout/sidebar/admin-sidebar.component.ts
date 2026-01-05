import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../features/auth/services/auth.service';
import { MenuItem } from '../../core/models/common.model';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-sidebar.html',
  // styleUrls: ['./admin-sidebar.component.scss']
})
export class AdminSidebarComponent implements OnInit {
  showMobileMenu = false;
  
  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      routerLink: '/admin/dashboard',
      icon: 'fas fa-tachometer-alt'
    },
    {
      label: 'User Management',
      routerLink: '/admin/users',
      icon: 'fas fa-users'
    },
    {
      label: 'Venue Management',
      routerLink: '/admin/venues',
      icon: 'fas fa-building'
    },
    {
      label: 'Booking Management',
      routerLink: '/admin/bookings',
      icon: 'fas fa-calendar-check'
    },
    {
      label: 'Reports & Analytics',
      routerLink: '/admin/reports',
      icon: 'fas fa-chart-bar'
    },
    {
      label: 'System Settings',
      routerLink: '/admin/settings',
      icon: 'fas fa-cog'
    }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Component initialization
  }

  toggleMobileMenu(): void {
    this.showMobileMenu = !this.showMobileMenu;
  }

  closeMobileMenu(): void {
    this.showMobileMenu = false;
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.closeMobileMenu();
      },
      error: (error) => {
        console.error('Logout error:', error);
        this.authService.doLogout();
        this.closeMobileMenu();
      }
    });
  }
}