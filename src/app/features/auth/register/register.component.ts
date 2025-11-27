import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonComponent, LoadingComponent],
  template: `
    <div class="min-h-screen hero-bg flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8">
        <div class="glass-effect rounded-2xl shadow-2xl p-8 animate-fade-in">
          <!-- Header -->
          <div class="text-center">
            <h2 class="text-3xl font-extrabold text-white mb-2">
              Join VenueVista
            </h2>
            <p class="text-gray-200">Create your account to start booking venues</p>
          </div>

          <!-- Registration Form -->
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="mt-8 space-y-6">
            
            <!-- Role Selection -->
            <div>
              <label class="block text-sm font-medium text-white mb-2">
                Account Type
              </label>
              <div class="grid grid-cols-2 gap-4">
                <label class="relative">
                  <input 
                    type="radio" 
                    value="customer" 
                    formControlName="role"
                    class="sr-only"
                  >
                  <div [class]="getRoleCardClasses('customer')">
                    <i class="fas fa-user text-2xl mb-2"></i>
                    <div class="text-sm font-medium">Customer</div>
                    <div class="text-xs opacity-75">Book venues</div>
                  </div>
                </label>
                <label class="relative">
                  <input 
                    type="radio" 
                    value="moderator" 
                    formControlName="role"
                    class="sr-only"
                  >
                  <div [class]="getRoleCardClasses('moderator')">
                    <i class="fas fa-building text-2xl mb-2"></i>
                    <div class="text-sm font-medium">Venue Owner</div>
                    <div class="text-xs opacity-75">Manage venues</div>
                  </div>
                </label>
              </div>
            </div>

            <!-- Name Fields -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label for="firstName" class="block text-sm font-medium text-white mb-2">
                  First Name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  formControlName="firstName"
                  required
                  class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                  placeholder="John"
                >
                <div 
                  *ngIf="registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched"
                  class="mt-1 text-red-300 text-xs"
                >
                  <div *ngIf="registerForm.get('firstName')?.errors?.['required']">Required</div>
                </div>
              </div>

              <div>
                <label for="lastName" class="block text-sm font-medium text-white mb-2">
                  Last Name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  formControlName="lastName"
                  required
                  class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                  placeholder="Doe"
                >
                <div 
                  *ngIf="registerForm.get('lastName')?.invalid && registerForm.get('lastName')?.touched"
                  class="mt-1 text-red-300 text-xs"
                >
                  <div *ngIf="registerForm.get('lastName')?.errors?.['required']">Required</div>
                </div>
              </div>
            </div>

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
                placeholder="john@example.com"
              >
              <div 
                *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
                class="mt-2 text-red-300 text-sm"
              >
                <div *ngIf="registerForm.get('email')?.errors?.['required']">Email is required</div>
                <div *ngIf="registerForm.get('email')?.errors?.['email']">Please enter a valid email</div>
              </div>
            </div>

            <!-- Phone Field -->
            <div>
              <label for="phone" class="block text-sm font-medium text-white mb-2">
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                formControlName="phone"
                required
                class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                placeholder="(555) 123-4567"
              >
              <div 
                *ngIf="registerForm.get('phone')?.invalid && registerForm.get('phone')?.touched"
                class="mt-2 text-red-300 text-sm"
              >
                <div *ngIf="registerForm.get('phone')?.errors?.['required']">Phone number is required</div>
                <div *ngIf="registerForm.get('phone')?.errors?.['pattern']">Please enter a valid phone number</div>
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
                  placeholder="Create a strong password"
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
                *ngIf="registerForm.get('password')?.invalid && registerForm.get('password')?.touched"
                class="mt-2 text-red-300 text-sm"
              >
                <div *ngIf="registerForm.get('password')?.errors?.['required']">Password is required</div>
                <div *ngIf="registerForm.get('password')?.errors?.['minlength']">Password must be at least 8 characters</div>
                <div *ngIf="registerForm.get('password')?.errors?.['pattern']">Password must contain uppercase, lowercase, number and special character</div>
              </div>
            </div>

            <!-- Confirm Password Field -->
            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-white mb-2">
                Confirm Password
              </label>
              <div class="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  [type]="showConfirmPassword ? 'text' : 'password'"
                  formControlName="confirmPassword"
                  required
                  class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                  placeholder="Confirm your password"
                >
                <button
                  type="button"
                  (click)="toggleConfirmPasswordVisibility()"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-600 hover:text-gray-800"
                >
                  <i [class]="showConfirmPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                </button>
              </div>
              <div 
                *ngIf="registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched"
                class="mt-2 text-red-300 text-sm"
              >
                <div *ngIf="registerForm.get('confirmPassword')?.errors?.['required']">Please confirm your password</div>
                <div *ngIf="registerForm.get('confirmPassword')?.errors?.['mismatch']">Passwords do not match</div>
              </div>
            </div>

            <!-- Venue Information (Only for Moderators) -->
            <div *ngIf="registerForm.get('role')?.value === 'moderator'" class="space-y-4 border-t border-white/20 pt-6">
              <div class="text-center">
                <h3 class="text-lg font-medium text-white mb-2">Venue Information</h3>
                <p class="text-gray-200 text-sm">Provide details about your venue to complete your registration</p>
              </div>

              <!-- Venue Name -->
              <div>
                <label for="venueName" class="block text-sm font-medium text-white mb-2">
                  Venue Name *
                </label>
                <input
                  id="venueName"
                  name="venueName"
                  type="text"
                  formControlName="venueName"
                  class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                  placeholder="Enter your venue name"
                >
                <div 
                  *ngIf="registerForm.get('venueName')?.invalid && registerForm.get('venueName')?.touched"
                  class="mt-2 text-red-300 text-sm"
                >
                  <div *ngIf="registerForm.get('venueName')?.errors?.['required']">Venue name is required</div>
                  <div *ngIf="registerForm.get('venueName')?.errors?.['minlength']">Venue name must be at least 3 characters</div>
                </div>
              </div>

              <!-- Venue Address -->
              <div>
                <label for="venueAddress" class="block text-sm font-medium text-white mb-2">
                  Address *
                </label>
                <input
                  id="venueAddress"
                  name="venueAddress"
                  type="text"
                  formControlName="venueAddress"
                  class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                  placeholder="Enter venue street address"
                >
                <div 
                  *ngIf="registerForm.get('venueAddress')?.invalid && registerForm.get('venueAddress')?.touched"
                  class="mt-2 text-red-300 text-sm"
                >
                  <div *ngIf="registerForm.get('venueAddress')?.errors?.['required']">Address is required</div>
                </div>
              </div>

              <!-- City, State, Country Grid -->
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label for="venueCity" class="block text-sm font-medium text-white mb-2">
                    City *
                  </label>
                  <input
                    id="venueCity"
                    name="venueCity"
                    type="text"
                    formControlName="venueCity"
                    class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                    placeholder="City"
                  >
                  <div 
                    *ngIf="registerForm.get('venueCity')?.invalid && registerForm.get('venueCity')?.touched"
                    class="mt-2 text-red-300 text-sm"
                  >
                    <div *ngIf="registerForm.get('venueCity')?.errors?.['required']">City is required</div>
                  </div>
                </div>

                <div>
                  <label for="venueState" class="block text-sm font-medium text-white mb-2">
                    State/Province *
                  </label>
                  <input
                    id="venueState"
                    name="venueState"
                    type="text"
                    formControlName="venueState"
                    class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                    placeholder="State"
                  >
                  <div 
                    *ngIf="registerForm.get('venueState')?.invalid && registerForm.get('venueState')?.touched"
                    class="mt-2 text-red-300 text-sm"
                  >
                    <div *ngIf="registerForm.get('venueState')?.errors?.['required']">State is required</div>
                  </div>
                </div>

                <div>
                  <label for="venueCountry" class="block text-sm font-medium text-white mb-2">
                    Country *
                  </label>
                  <input
                    id="venueCountry"
                    name="venueCountry"
                    type="text"
                    formControlName="venueCountry"
                    class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                    placeholder="Country"
                  >
                  <div 
                    *ngIf="registerForm.get('venueCountry')?.invalid && registerForm.get('venueCountry')?.touched"
                    class="mt-2 text-red-300 text-sm"
                  >
                    <div *ngIf="registerForm.get('venueCountry')?.errors?.['required']">Country is required</div>
                  </div>
                </div>
              </div>

              <!-- Postal Code -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="venuePostalCode" class="block text-sm font-medium text-white mb-2">
                    Postal/ZIP Code *
                  </label>
                  <input
                    id="venuePostalCode"
                    name="venuePostalCode"
                    type="text"
                    formControlName="venuePostalCode"
                    class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                    placeholder="Postal code"
                  >
                  <div 
                    *ngIf="registerForm.get('venuePostalCode')?.invalid && registerForm.get('venuePostalCode')?.touched"
                    class="mt-2 text-red-300 text-sm"
                  >
                    <div *ngIf="registerForm.get('venuePostalCode')?.errors?.['required']">Postal code is required</div>
                    <div *ngIf="registerForm.get('venuePostalCode')?.errors?.['pattern']">Invalid postal code format</div>
                  </div>
                </div>
              </div>

              <!-- Venue Description -->
              <div>
                <label for="venueDescription" class="block text-sm font-medium text-white mb-2">
                  Description (Optional)
                </label>
                <textarea
                  id="venueDescription"
                  name="venueDescription"
                  formControlName="venueDescription"
                  rows="3"
                  class="appearance-none rounded-lg relative block w-full px-4 py-3 bg-white/80 text-gray-900 placeholder-gray-500 border border-white/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                  placeholder="Brief description of your venue"
                ></textarea>
                <div 
                  *ngIf="registerForm.get('venueDescription')?.invalid && registerForm.get('venueDescription')?.touched"
                  class="mt-2 text-red-300 text-sm"
                >
                  <div *ngIf="registerForm.get('venueDescription')?.errors?.['maxlength']">Description cannot exceed 500 characters</div>
                </div>
              </div>
            </div>

            <!-- Terms & Conditions -->
            <div class="flex items-center">
              <input
                id="agreeToTerms"
                name="agreeToTerms"
                type="checkbox"
                formControlName="agreeToTerms"
                class="h-4 w-4 text-accent focus:ring-accent border-gray-300 rounded"
              >
              <label for="agreeToTerms" class="ml-2 block text-sm text-gray-200">
                I agree to the 
                <a href="#" class="text-accent hover:text-yellow-300 underline">Terms and Conditions</a>
                and 
                <a href="#" class="text-accent hover:text-yellow-300 underline">Privacy Policy</a>
              </label>
            </div>
            <div 
              *ngIf="registerForm.get('agreeToTerms')?.invalid && registerForm.get('agreeToTerms')?.touched"
              class="mt-1 text-red-300 text-sm"
            >
              <div *ngIf="registerForm.get('agreeToTerms')?.errors?.['required']">You must agree to the terms and conditions</div>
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

            <!-- Debug Information (Remove in production) -->
            <div *ngIf="true" class="text-xs text-gray-300 p-2 bg-black/20 rounded">
              <p>Form Valid: {{ registerForm.valid }}</p>
              <p>Selected Role: {{ registerForm.get('role')?.value }}</p>
              <p *ngIf="registerForm.get('role')?.value === 'moderator'">
                Venue Name Valid: {{ registerForm.get('venueName')?.valid }} | 
                Address Valid: {{ registerForm.get('venueAddress')?.valid }} | 
                City Valid: {{ registerForm.get('venueCity')?.valid }}
              </p>
              <div *ngIf="!registerForm.valid">
                <p>Form Errors:</p>
                <pre class="text-xs">{{ getFormErrors() | json }}</pre>
              </div>
            </div>

            <!-- Submit Button -->
            <div>
              <app-button
                type="submit"
                variant="primary"
                size="lg"
                [fullWidth]="true"
                [loading]="isLoading"
                [disabled]="registerForm.invalid"
              >
                Create Account
              </app-button>
            </div>
          </form>

          <!-- Login Link -->
          <div class="mt-6">
            <div class="relative">
              <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-gray-300 opacity-50"></div>
              </div>
              <div class="relative flex justify-center text-sm">
                <span class="px-2 bg-transparent text-gray-200">Already have an account?</span>
              </div>
            </div>

            <div class="mt-6 text-center">
              <button
                type="button"
                (click)="navigateToLogin()"
                class="font-medium text-accent hover:text-yellow-300 transition-colors"
              >
                Sign in instead
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  isLoading = false;
  showPassword = false;
  showConfirmPassword = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(): void {
    this.registerForm = this.formBuilder.group({
      role: ['customer', [Validators.required]],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[\+]?[1-9][\d]{0,15}$/)]],
      password: ['', [
        Validators.required, 
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      ]],
      confirmPassword: ['', [Validators.required]],
      agreeToTerms: [false, [Validators.requiredTrue]],
      // Venue fields for moderator registration
      venueName: [''],
      venueAddress: [''],
      venueCity: [''],
      venueState: [''],
      venueCountry: [''],
      venuePostalCode: [''],
      venueDescription: ['']
    }, { validators: this.passwordMatchValidator });

    // Initialize validators based on default role
    this.updateVenueValidators('customer');

    // Add conditional validators for venue fields when moderator is selected
    this.registerForm.get('role')?.valueChanges.subscribe(role => {
      this.updateVenueValidators(role);
    });
  }

  updateVenueValidators(role: string): void {
    const venueFields = ['venueName', 'venueAddress', 'venueCity', 'venueState', 'venueCountry', 'venuePostalCode'];
    
    if (role === 'moderator') {
      // Add required validators for venue fields
      this.registerForm.get('venueName')?.setValidators([Validators.required, Validators.minLength(3), Validators.maxLength(100)]);
      this.registerForm.get('venueAddress')?.setValidators([Validators.required, Validators.minLength(5), Validators.maxLength(255)]);
      this.registerForm.get('venueCity')?.setValidators([Validators.required, Validators.minLength(2), Validators.maxLength(100)]);
      this.registerForm.get('venueState')?.setValidators([Validators.required, Validators.minLength(2), Validators.maxLength(100)]);
      this.registerForm.get('venueCountry')?.setValidators([Validators.required, Validators.minLength(2), Validators.maxLength(100)]);
      this.registerForm.get('venuePostalCode')?.setValidators([Validators.required, Validators.pattern(/^[A-Za-z0-9\s-]{4,10}$/)]);
      this.registerForm.get('venueDescription')?.setValidators([Validators.maxLength(500)]);
    } else {
      // Remove validators for customer registration
      venueFields.forEach(field => {
        this.registerForm.get(field)?.clearValidators();
      });
    }

    // Update validation status
    venueFields.forEach(field => {
      this.registerForm.get(field)?.updateValueAndValidity();
    });
  }

  passwordMatchValidator(form: FormGroup): { [key: string]: boolean } | null {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ mismatch: true });
      return { mismatch: true };
    } else {
      const errors = confirmPassword?.errors;
      if (errors) {
        delete errors['mismatch'];
        confirmPassword.setErrors(Object.keys(errors).length ? errors : null);
      }
    }
    
    return null;
  }

  getRoleCardClasses(role: string): string {
    const baseClasses = 'flex flex-col items-center p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 text-center';
    const selectedRole = this.registerForm.get('role')?.value;
    
    if (selectedRole === role) {
      return `${baseClasses} bg-accent bg-opacity-20 border-accent text-white`;
    } else {
      return `${baseClasses} bg-white bg-opacity-10 border-white border-opacity-30 text-gray-200 hover:bg-opacity-20`;
    }
  }

  // Helper method to check form validity for debugging
  isFormValid(): boolean {
    return this.registerForm.valid;
  }

  // Helper method to get form errors for debugging
  getFormErrors(): any {
    const errors: any = {};
    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      if (control && control.errors) {
        errors[key] = control.errors;
      }
    });
    return errors;
  }

  onSubmit(): void {
    if (this.registerForm.valid && !this.isLoading) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const role = this.registerForm.get('role')?.value;
      const userData: any = {
        firstName: this.registerForm.get('firstName')?.value,
        lastName: this.registerForm.get('lastName')?.value,
        email: this.registerForm.get('email')?.value,
        phone: this.registerForm.get('phone')?.value,
        password: this.registerForm.get('password')?.value,
        role: role
      };

      // Add venue data for moderator registration
      if (role === 'moderator') {
        userData.venue = {
          name: this.registerForm.get('venueName')?.value,
          address: this.registerForm.get('venueAddress')?.value,
          city: this.registerForm.get('venueCity')?.value,
          state: this.registerForm.get('venueState')?.value,
          country: this.registerForm.get('venueCountry')?.value,
          postal_code: this.registerForm.get('venuePostalCode')?.value,
          description: this.registerForm.get('venueDescription')?.value
        };
      }

      this.authService.register(userData).subscribe({
        next: (user) => {
          this.isLoading = false;
          if (role === 'moderator') {
            this.successMessage = 'Venue owner account created successfully! Please login to continue.';
          } else {
            this.successMessage = 'Account created successfully! Please login to continue.';
          }
          
          // Redirect to login after successful registration
          setTimeout(() => {
            this.router.navigate(['/auth/login']);
          }, 2000);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.userMessage || 'Registration failed. Please try again.';
          console.error('Registration error:', error);
        }
      });
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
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
        this.router.navigate(['/']);
    }
  }
}