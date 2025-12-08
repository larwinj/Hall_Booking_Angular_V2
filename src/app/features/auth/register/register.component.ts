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
  templateUrl: `./register.html`,
  // styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  isLoading = false;
  showPassword = false;
  showConfirmPassword = false;
  errorMessage = '';
  successMessage = '';
  registrationStep = 1; // Step 1: Personal Info, Step 2: Venue Info (for moderator)

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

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
    const baseClasses = 'flex flex-col items-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 text-center hover:shadow-md';
    const selectedRole = this.registerForm.get('role')?.value;

    if (selectedRole === role) {
      return `${baseClasses} bg-gradient-to-br from-purple-50 to-blue-50 border-purple-500 shadow-lg ring-2 ring-purple-200`;
    } else {
      return `${baseClasses} bg-gray-50 border-gray-200 hover:border-purple-300 hover:bg-white`;
    }
  }

  // Step navigation for multi-step registration
  nextStep(): void {
    if (this.isPersonalInfoValid()) {
      this.registrationStep = 2;
      this.errorMessage = '';
    } else {
      this.markPersonalFieldsTouched();
      this.errorMessage = 'Please fill in all required personal information correctly.';
    }
  }

  previousStep(): void {
    this.registrationStep = 1;
    this.errorMessage = '';
  }

  isPersonalInfoValid(): boolean {
    const personalFields = ['firstName', 'lastName', 'email', 'phone', 'password', 'confirmPassword'];
    return personalFields.every(field => this.registerForm.get(field)?.valid);
  }

  markPersonalFieldsTouched(): void {
    const personalFields = ['firstName', 'lastName', 'email', 'phone', 'password', 'confirmPassword'];
    personalFields.forEach(field => this.registerForm.get(field)?.markAsTouched());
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