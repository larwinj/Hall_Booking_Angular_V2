import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';

import { AuthService } from './core/services/auth.service';
import { NavbarComponent } from './layouts/navbar/navbar.component';
import { AdminSidebarComponent } from './layouts/admin-sidebar/admin-sidebar.component';
import { ModeratorSidebarComponent } from './layouts/moderator-sidebar/moderator-sidebar.component';
import { User } from './core/models/user.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet, 
    NavbarComponent, 
    AdminSidebarComponent, 
    ModeratorSidebarComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  title = 'VenueVista';
  currentUser: User | null = null;
  currentRoute = '';
  showNavbar = true;
  layoutType: 'navbar' | 'admin-sidebar' | 'moderator-sidebar' | 'none' = 'navbar';
  
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Subscribe to user changes
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
        this.updateLayoutType();
      });

    // Subscribe to route changes
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe((event: NavigationEnd) => {
        this.currentRoute = event.url;
        this.updateLayoutType();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateLayoutType(): void {
    // Determine layout based on current route and user role
    if (this.currentRoute.startsWith('/auth')) {
      this.layoutType = 'none';
      this.showNavbar = false;
    } else if (this.currentRoute.startsWith('/admin') && this.currentUser?.role === 'admin') {
      this.layoutType = 'admin-sidebar';
      this.showNavbar = false;
    } else if (this.currentRoute.startsWith('/moderator') && this.currentUser?.role === 'moderator') {
      this.layoutType = 'moderator-sidebar';
      this.showNavbar = false;
    } else {
      this.layoutType = 'navbar';
      this.showNavbar = true;
    }
  }
}
