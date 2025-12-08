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
  templateUrl:`./login.html`,
  // styleUrls: ['./login.component.scss']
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
      customer: { email: 'customer_2@gmail.com', password: 'Test@123' },
      moderator: { email: 'venue_3@gmail.com', password: 'Test@123' },
      admin: { email: 'admin_1@gmail.com', password: 'Test@123' }
    };

    this.loginForm.patchValue(testCredentials[role]);
    this.onSubmit();
  }
}