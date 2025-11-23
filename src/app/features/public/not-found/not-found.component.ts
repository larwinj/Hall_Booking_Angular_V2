import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonComponent],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full text-center">
        <div class="animate-bounce">
          <i class="fas fa-exclamation-triangle text-6xl text-gray-400 mb-8"></i>
        </div>
        
        <h1 class="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <h2 class="text-2xl font-semibold text-gray-700 mb-4">Page Not Found</h2>
        <p class="text-gray-600 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        
        <div class="space-y-4">
          <app-button
            variant="primary"
            size="lg"
            [fullWidth]="true"
            (click)="goHome()"
          >
            <i class="fas fa-home mr-2"></i>
            Go Home
          </app-button>
          
          <app-button
            variant="outline"
            size="lg"
            [fullWidth]="true"
            (click)="goBack()"
          >
            <i class="fas fa-arrow-left mr-2"></i>
            Go Back
          </app-button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./not-found.component.scss']
})
export class NotFoundComponent {
  
  constructor(private router: Router) {}

  goHome(): void {
    this.router.navigate(['/']);
  }

  goBack(): void {
    window.history.back();
  }
}