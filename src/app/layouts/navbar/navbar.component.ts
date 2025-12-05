import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonComponent],
  template: `
    <nav class="bg-white shadow-lg fixed w-full top-0 z-50 transition-all duration-300">
      <div class="w-full px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo -->
          <div class="flex-shrink-0">
            <h1 
              class="text-2xl font-bold text-primary-800 cursor-pointer"
              (click)="navigateHome()"
            >
              VenueVista
            </h1>
          </div>

          <!-- Desktop Menu -->
          <div class="hidden md:flex items-center space-x-8">
            <!-- Public Navigation -->
            <ng-container *ngIf="!currentUser">
              <a 
                routerLink="/"
                class="text-gray-700 hover:text-primary-800 transition-colors duration-300 px-3 py-2 rounded-md text-base font-medium"
                routerLinkActive="text-primary-800"
                [routerLinkActiveOptions]="{exact: true}"
              >
                Home
              </a>
              <a 
                routerLink="/venues"
                class="text-gray-700 hover:text-primary-800 transition-colors duration-300 px-3 py-2 rounded-md text-base font-medium"
                routerLinkActive="text-primary-800"
              >
                Venues
              </a>
            </ng-container>

            <!-- Customer Navigation -->
            <ng-container *ngIf="currentUser && currentUser.role === 'customer'">
              <a 
                routerLink="/customer/dashboard"
                class="text-gray-700 hover:text-primary-800 transition-colors duration-300 px-3 py-2 rounded-md text-base font-medium"
                routerLinkActive="text-primary-800"
              >
                Dashboard
              </a>
              <a 
                routerLink="/customer/venues"
                class="text-gray-700 hover:text-primary-800 transition-colors duration-300 px-3 py-2 rounded-md text-base font-medium"
                routerLinkActive="text-primary-800"
              >
                Venues
              </a>
              <a 
                routerLink="/customer/bookings"
                class="text-gray-700 hover:text-primary-800 transition-colors duration-300 px-3 py-2 rounded-md text-base font-medium"
                routerLinkActive="text-primary-800"
              >
                My Bookings
              </a>
              <a 
                routerLink="/customer/wallet"
                class="text-gray-700 hover:text-primary-800 transition-colors duration-300 px-3 py-2 rounded-md text-base font-medium flex items-center"
                routerLinkActive="text-primary-800"
              >
                Wallet
              </a>
            </ng-container>

            <!-- Auth Buttons -->
            <div class="flex items-center space-x-4">
              <ng-container *ngIf="!currentUser">
                <app-button 
                  variant="outline" 
                  size="sm"
                  (click)="navigateToLogin()"
                >
                  Login
                </app-button>
                <app-button 
                  variant="primary" 
                  size="sm"
                  (click)="navigateToRegister()"
                  [rounded]="true"
                >
                  Sign Up
                </app-button>
              </ng-container>

              <ng-container *ngIf="currentUser">
                <!-- Profile Dropdown -->
                <div class="relative" [class.show]="showProfileDropdown">
                  <button
                    (click)="toggleProfileDropdown()"
                    class="flex items-center space-x-2 text-gray-700 hover:text-primary-800 focus:outline-none"
                  >
                    <div class="w-8 h-8 bg-primary-800 text-white rounded-full flex items-center justify-center text-sm font-medium">
                      {{ getUserInitials() }}
                    </div>
                    <span class="hidden sm:block">{{ getDisplayName() }}</span>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                  </button>

                  <div 
                    *ngIf="showProfileDropdown"
                    class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border"
                  >
                    <a
                      routerLink="/profile"
                      class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      (click)="closeProfileDropdown()"
                    >
                      Profile
                    </a>
                    <button
                      (click)="logout()"
                      class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </ng-container>
            </div>
          </div>

          <!-- Mobile menu button -->
          <div class="md:hidden">
            <button 
              (click)="toggleMobileMenu()"
              class="text-gray-700 hover:text-primary-800 focus:outline-none"
            >
              <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile Menu -->
      <div 
        *ngIf="showMobileMenu"
        class="md:hidden bg-white shadow-lg border-t"
      >
        <div class="px-4 pt-2 pb-4 space-y-2">
          <!-- Mobile Navigation Items -->
          <ng-container *ngIf="!currentUser">
            <a 
              routerLink="/"
              class="block px-3 py-2 text-gray-700 hover:text-primary-800 rounded-md text-sm font-medium"
              (click)="closeMobileMenu()"
            >
              Home
            </a>
            <a 
              routerLink="/venues"
              class="block px-3 py-2 text-gray-700 hover:text-primary-800 rounded-md text-sm font-medium"
              (click)="closeMobileMenu()"
            >
              Venues
            </a>
          </ng-container>

          <ng-container *ngIf="currentUser && currentUser.role === 'customer'">
            <a 
              routerLink="/customer/dashboard"
              class="block px-3 py-2 text-gray-700 hover:text-primary-800 rounded-md text-sm font-medium"
              (click)="closeMobileMenu()"
            >
              Dashboard
            </a>
            <a 
              routerLink="/customer/venues"
              class="block px-3 py-2 text-gray-700 hover:text-primary-800 rounded-md text-sm font-medium"
              (click)="closeMobileMenu()"
            >
              Venues
            </a>
            <a 
              routerLink="/customer/bookings"
              class="block px-3 py-2 text-gray-700 hover:text-primary-800 rounded-md text-sm font-medium"
              (click)="closeMobileMenu()"
            >
              My Bookings
            </a>
            <a 
              routerLink="/customer/wallet"
              class="block px-3 py-2 text-gray-700 hover:text-primary-800 rounded-md text-sm font-medium"
              (click)="closeMobileMenu()"
            >
              <i class="fas fa-wallet mr-1 text-sm"></i>
              Wallet
            </a>
          </ng-container>

          <!-- Mobile Auth -->
          <div class="pt-4 border-t">
            <ng-container *ngIf="!currentUser">
              <app-button 
                variant="outline" 
                size="sm"
                [fullWidth]="true"
                class="mb-2"
                (click)="navigateToLogin()"
              >
                Login
              </app-button>
              <app-button 
                variant="primary" 
                size="sm"
                [fullWidth]="true"
                (click)="navigateToRegister()"
              >
                Sign Up
              </app-button>
            </ng-container>

            <ng-container *ngIf="currentUser">
              <div class="flex items-center space-x-3 px-3 py-2 border-b">
                <div class="w-10 h-10 bg-primary-800 text-white rounded-full flex items-center justify-center font-medium">
                  {{ getUserInitials() }}
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">{{ getDisplayName() }}</p>
                  <p class="text-xs text-gray-500 capitalize">{{ currentUser.role }}</p>
                </div>
              </div>
              <a
                routerLink="/profile"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                (click)="closeMobileMenu()"
              >
                Profile
              </a>
              <button
                (click)="logout()"
                class="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Logout
              </button>
            </ng-container>
          </div>
        </div>
      </div>
    </nav>

    <!-- Spacer to prevent content from hiding behind fixed navbar -->
    <div class="h-16"></div>
  `,
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  showMobileMenu = false;
  showProfileDropdown = false;
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  navigateHome(): void {
    if (this.currentUser) {
      switch (this.currentUser.role) {
        case 'customer':
          this.router.navigate(['/customer/dashboard']);
          break;
        case 'moderator':
          this.router.navigate(['/moderator/dashboard']);
          break;
        case 'admin':
          this.router.navigate(['/admin/dashboard']);
          break;
        default:
          this.router.navigate(['/']);
      }
    } else {
      this.router.navigate(['/']);
    }
  }

  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
    this.closeMobileMenu();
  }

  navigateToRegister(): void {
    this.router.navigate(['/auth/register']);
    this.closeMobileMenu();
  }

  toggleMobileMenu(): void {
    this.showMobileMenu = !this.showMobileMenu;
    this.showProfileDropdown = false;
  }

  closeMobileMenu(): void {
    this.showMobileMenu = false;
  }

  toggleProfileDropdown(): void {
    this.showProfileDropdown = !this.showProfileDropdown;
    this.showMobileMenu = false;
  }

  closeProfileDropdown(): void {
    this.showProfileDropdown = false;
  }

  getUserInitials(): string {
    if (this.currentUser) {
      // Use first two characters of email before @ symbol
      const emailParts = this.currentUser.email.split('@')[0];
      return emailParts.length >= 2 ?
        emailParts.substring(0, 2).toUpperCase() :
        emailParts.charAt(0).toUpperCase() + 'U';
    }
    return '';
  }

  getDisplayName(): string {
    if (this.currentUser) {
      // Extract name from email (part before @)
      const emailName = this.currentUser.email.split('@')[0];
      // Capitalize first letter and replace dots/underscores with spaces
      return emailName.charAt(0).toUpperCase() +
        emailName.slice(1).replace(/[._]/g, ' ');
    }
    return '';
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.closeProfileDropdown();
        this.closeMobileMenu();
      },
      error: (error) => {
        console.error('Logout error:', error);
        // Still clear local session even if server logout fails
        this.authService.doLogout();
        this.closeProfileDropdown();
        this.closeMobileMenu();
      }
    });
  }
}