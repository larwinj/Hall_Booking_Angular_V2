import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonComponent, LoadingComponent],
  templateUrl: './dashboard.html',
  // styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: any = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    // TODO: Load dashboard data from services
  }

  navigateToVenues(): void {
    this.router.navigate(['/customer/venues']);
  }

  navigateToBookings(): void {
    this.router.navigate(['/customer/bookings']);
  }

  navigateToProfile(): void {
    this.router.navigate(['/profile']);
  }
}