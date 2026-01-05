import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { AuthService } from '../../features/auth/services/auth.service';

import { User } from '../../core/models/user.model';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonComponent],
  templateUrl: './navbar.html',
  // styleUrls: ['./navbar.component.scss']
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