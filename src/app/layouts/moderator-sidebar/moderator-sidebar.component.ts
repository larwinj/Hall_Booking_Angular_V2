import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { MenuItem } from '../../core/models/common.model';

@Component({
  selector: 'app-moderator-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="flex min-h-screen bg-gray-50">
      <!-- Desktop Sidebar -->
      <div class="w-64 bg-primary-900 text-white flex-shrink-0 hidden lg:block shadow-xl fixed h-full z-40">
        <div class="p-6">
          <div class="flex items-center space-x-2">
            <h1 class="text-2xl font-bold">VenueVista</h1>
          </div>
          <p class="text-primary-200 text-sm mt-1">Moderator Dashboard</p>
        </div>

        <nav class="mt-8">
          <div class="px-4 space-y-2">
            <ng-container *ngFor="let item of menuItems">
              <a
                [routerLink]="item.routerLink"
                class="flex items-center px-4 py-3 text-primary-200 font-medium hover:bg-primary-700 hover:text-white rounded-lg transition-all duration-200"
                routerLinkActive="bg-primary-700 text-white shadow-md"
              >
                <i [class]="item.icon + ' mr-3'" *ngIf="item.icon"></i>
                {{ item.label }}
              </a>
            </ng-container>
          </div>

          <div class="absolute bottom-4 w-64 px-4">
            <button
              (click)="logout()"
              class="w-full flex items-center px-4 py-3 text-primary-200 hover:bg-primary-700 hover:text-white rounded-lg transition-all duration-200 text-left"
            >
              <i class="fas fa-sign-out-alt mr-3"></i>
              Log Out
            </button>
          </div>
        </nav>
      </div>

      <!-- Mobile Menu Button -->
      <div class="lg:hidden fixed top-4 left-4 z-50">
        <button
          (click)="toggleMobileMenu()"
          class="bg-primary-600 text-white p-3 rounded-lg shadow-lg"
        >
          <i class="fas fa-bars"></i>
        </button>
      </div>

      <!-- Mobile Sidebar Overlay -->
      <div 
        *ngIf="showMobileMenu"
        class="lg:hidden fixed inset-0 z-40"
        (click)="closeMobileMenu()"
      >
        <div class="fixed inset-0 bg-black opacity-50"></div>
        <div class="fixed left-0 top-0 w-3/4 sm:w-64 h-full bg-gradient-to-b from-primary-600 to-primary-800 text-white transition-transform transform translate-x-0 shadow-xl">
          <div class="p-4 sm:p-6">
            <div class="flex justify-between items-center">
              <div class="flex items-center space-x-2">
                <h1 class="text-lg font-bold">VenueVista</h1>
              </div>
              <button 
                (click)="closeMobileMenu()"
                class="text-white"
              >
                <i class="fas fa-times text-xl"></i>
              </button>
            </div>
            <p class="text-primary-200 text-sm mt-1">Moderator Dashboard</p>
          </div>

          <nav class="mt-4">
            <div class="px-3 sm:px-4 space-y-2 text-sm sm:text-base">
              <ng-container *ngFor="let item of menuItems">
                <a
                  [routerLink]="item.routerLink"
                  class="flex items-center px-4 py-3 text-primary-200 hover:bg-primary-700 hover:text-white rounded-lg"
                  routerLinkActive="bg-primary-700 text-white"
                  (click)="closeMobileMenu()"
                >
                  <i [class]="item.icon + ' mr-3'" *ngIf="item.icon"></i>
                  {{ item.label }}
                </a>
              </ng-container>
              
              <button
                (click)="logout()"
                class="w-full flex items-center px-4 py-3 text-primary-200 hover:bg-primary-700 hover:text-white rounded-lg text-left"
              >
                <i class="fas fa-sign-out-alt mr-3"></i>
                Log Out
              </button>
            </div>
          </nav>
        </div>
      </div>

      <!-- Main Content -->
      <div class="flex-1 lg:ml-64">
        <main class="p-6">
          <ng-content></ng-content>
        </main>
      </div>
    </div>
  `,
  styleUrls: ['./moderator-sidebar.component.scss']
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