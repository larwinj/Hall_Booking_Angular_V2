import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { ButtonComponent } from '../../../../shared/components/button/button.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonComponent],
  templateUrl: './home.html',
  // styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  
  constructor(private router: Router) {}

  searchVenues(): void {
    // Navigate to venues page with search parameters
    this.router.navigate(['/venues']);
  }

  exploreAll(): void {
    this.router.navigate(['/venues']);
  }

  getStarted(): void {
    this.router.navigate(['/auth/register']);
  }

  learnMore(): void {
    // Scroll to features section or navigate to about page
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  }
}
