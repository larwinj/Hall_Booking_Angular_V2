import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonComponent, LoadingComponent],
  template: `
    <div class="min-h-screen hero-bg flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8">
        <div class="glass-effect rounded-2xl shadow-2xl p-8 animate-fade-in">
          <!-- Header -->
          <div class="text-center">
            <h2 class="text-3xl font-extrabold text-white mb-2">
              Welcome Back
            </h2>
            <p class="text-gray-200">Sign in to your VenueVista account</p>
          </div>

          <!-- Login Form -->
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="mt-8 space-y-6">
            <!-- Email Field -->
            <div>
              <label for="email" class="block text-sm font-medium text-white mb-2">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                formControlName="email"
                required
                class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                placeholder="Enter your email"
              >
              <div 
                *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
                class="mt-2 text-red-300 text-sm"
              >
                <div *ngIf="loginForm.get('email')?.errors?.['required']">Email is required</div>
                <div *ngIf="loginForm.get('email')?.errors?.['email']">Please enter a valid email</div>
              </div>
            </div>

            <!-- Password Field -->
            <div>
              <label for="password" class="block text-sm font-medium text-white mb-2">
                Password
              </label>
              <div class="relative">
                <input
                  id="password"
                  name="password"
                  [type]="showPassword ? 'text' : 'password'"
                  formControlName="password"
                  required
                  class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                  placeholder="Enter your password"
                >
                <button
                  type="button"
                  (click)="togglePasswordVisibility()"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-600 hover:text-gray-800"
                >
                  <i [class]="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                </button>
              </div>
              <div 
                *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched"
                class="mt-2 text-red-300 text-sm"
              >
                <div *ngIf="loginForm.get('password')?.errors?.['required']">Password is required</div>
                <div *ngIf="loginForm.get('password')?.errors?.['minlength']">Password must be at least 6 characters</div>
              </div>
            </div>

            <!-- Remember Me & Forgot Password -->
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  formControlName="rememberMe"
                  class="h-4 w-4 text-accent focus:ring-accent border-gray-300 rounded"
                >
                <label for="remember-me" class="ml-2 block text-sm text-gray-200">
                  Remember me
                </label>
              </div>

              <div class="text-sm">
                <a routerLink="/auth/forgot-password" class="font-medium text-accent hover:text-yellow-300 transition-colors">
                  Forgot your password?
                </a>
              </div>
            </div>

            <!-- Error Message -->
            <div 
              *ngIf="errorMessage"
              class="rounded-lg bg-red-500 bg-opacity-20 border border-red-400 p-3"
            >
              <p class="text-red-200 text-sm">{{ errorMessage }}</p>
            </div>

            <!-- Success Message -->
            <div 
              *ngIf="successMessage"
              class="rounded-lg bg-green-500 bg-opacity-20 border border-green-400 p-3"
            >
              <p class="text-green-200 text-sm">{{ successMessage }}</p>
            </div>

            <!-- Submit Button -->
            <div>
              <app-button
                type="submit"
                variant="primary"
                size="lg"
                [fullWidth]="true"
                [loading]="isLoading"
                [disabled]="loginForm.invalid"
              >
                Sign In
              </app-button>
            </div>
          </form>

          <!-- Register Link -->
          <div class="mt-6">
            <div class="relative">
              <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-gray-300 opacity-50"></div>
              </div>
              <div class="relative flex justify-center text-sm">
                <span class="px-2 bg-transparent text-gray-200">New to VenueVista?</span>
              </div>
            </div>

            <div class="mt-6">
              <app-button
                variant="outline"
                size="lg"
                [fullWidth]="true"
                (click)="navigateToRegister()"
              >
                Create an Account
              </app-button>
            </div>
          </div>

          <!-- Role Selection for Testing -->
          <div class="mt-6 text-center" *ngIf="true">
            <p class="text-xs text-gray-300 mb-2">Quick Login (Development Only)</p>
            <div class="flex space-x-2">
              <button 
                (click)="quickLogin('customer')"
                class="px-3 py-1 text-xs bg-blue-600 text-white rounded"
              >
                Customer
              </button>
              <button 
                (click)="quickLogin('moderator')"
                class="px-3 py-1 text-xs bg-green-600 text-white rounded"
              >
                Moderator
              </button>
              <button 
                (click)="quickLogin('admin')"
                class="px-3 py-1 text-xs bg-red-600 text-white rounded"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  isLoading = false;
  showPassword = false;
  errorMessage = '';
  successMessage = '';
  returnUrl = '/';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  initializeForm(): void {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid && !this.isLoading) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const credentials = {
        email: this.loginForm.get('email')?.value,
        password: this.loginForm.get('password')?.value
      };

      this.authService.login(credentials).subscribe({
        next: (tokenPair) => {
          this.isLoading = false;
          this.successMessage = 'Login successful! Redirecting...';
          
          // Get current user from the service after login
          setTimeout(() => {
            const user = this.authService.getCurrentUser();
            console.log('Current user after login:', user); // Debug log
            if (user && user.role) {
              console.log('Redirecting user with role:', user.role); // Debug log
              this.redirectUser(user.role);
            } else {
              console.warn('No user or role found, redirecting to home'); // Debug log
              this.router.navigate(['/customer/dashboard']); // Default fallback
            }
          }, 1000);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.userMessage || 'Login failed. Please try again.';
          console.error('Login error:', error);
        }
      });
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  navigateToRegister(): void {
    this.router.navigate(['/auth/register']);
  }

  private redirectUser(role: string): void {
    switch (role) {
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
        this.router.navigate([this.returnUrl]);
    }
  }

  // Development helper method
  quickLogin(role: 'customer' | 'moderator' | 'admin'): void {
    const testCredentials = {
      customer: { email: 'customer@test.com', password: 'password123' },
      moderator: { email: 'moderator@test.com', password: 'password123' },
      admin: { email: 'admin@test.com', password: 'password123' }
    };

    this.loginForm.patchValue(testCredentials[role]);
    this.onSubmit();
  }
}