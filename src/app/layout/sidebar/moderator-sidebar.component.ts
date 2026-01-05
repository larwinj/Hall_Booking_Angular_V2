import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../features/auth/services/auth.service';

import { MenuItem } from '../../core/models/common.model';

@Component({
  selector: 'app-moderator-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl:'moderator-sidebar.html',
  // styleUrls: ['./moderator-sidebar.component.scss']
})
export class ModeratorSidebarComponent implements OnInit {
  showMobileMenu = false;
  
  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      routerLink: '/moderator/dashboard',
      icon: 'fas fa-tachometer-alt'
    },
    {
      label: 'My Venues',
      routerLink: '/moderator/venues',
      icon: 'fas fa-building'
    },
    {
      label: 'Venue Bookings',
      routerLink: '/moderator/bookings',
      icon: 'fas fa-calendar-check'
    },
    {
      label: 'Analytics',
      routerLink: '/moderator/analytics',
      icon: 'fas fa-chart-line'
    },
    {
      label: 'Revenue Reports',
      routerLink: '/moderator/revenue',
      icon: 'fas fa-dollar-sign'
    },
    {
      label: 'Profile Settings',
      routerLink: '/moderator/settings',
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