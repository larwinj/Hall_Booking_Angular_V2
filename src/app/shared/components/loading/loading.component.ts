import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="getContainerClasses()" *ngIf="show">
      <div [class]="getSpinnerClasses()"></div>
      <p *ngIf="message" [class]="getMessageClasses()">{{ message }}</p>
    </div>
  `,
  // styleUrls: ['./loading.component.scss']
})
export class LoadingComponent {
  @Input() show = false;
  @Input() message = '';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() overlay = false;
  @Input() center = true;

  getContainerClasses(): string {
    let classes = 'flex flex-col items-center';
    
    if (this.center) {
      classes += ' justify-center';
    }
    
    if (this.overlay) {
      classes += ' fixed inset-0 bg-black bg-opacity-50 z-50';
    }
    
    return classes;
  }

  getSpinnerClasses(): string {
    const baseClasses = 'animate-spin rounded-full border-4 border-gray-200 border-t-primary-800';
    
    const sizeClasses = {
      sm: 'h-6 w-6',
      md: 'h-10 w-10',
      lg: 'h-16 w-16'
    };
    
    return `${baseClasses} ${sizeClasses[this.size]}`;
  }

  getMessageClasses(): string {
    return 'mt-4 text-gray-600 text-center';
  }
}