import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService, User } from '../../../auth/services/auth.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';

@Component({
  selector: 'app-moderator-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ButtonComponent],
  templateUrl: './settings.html',
  styleUrls: []
})
export class SettingsComponent implements OnInit {
  profileForm!: FormGroup;
  passwordForm!: FormGroup;
  user: User | null = null;
  isSaving = false;
  isChangingPassword = false;
  successMessage = '';
  errorMessage = '';
  passwordMismatch = false;

  preferences = {
    emailNotifications: true,
    smsNotifications: false,
    weeklyReports: true,
    marketingEmails: false
  };

  constructor(private authService: AuthService, private formBuilder: FormBuilder) {
    this.initializeForms();
  }

  ngOnInit(): void {
    this.loadUserProfile();
  }

  initializeForms(): void {
    this.profileForm = this.formBuilder.group({
      full_name: ['', Validators.required],
      phone: [''],
      company_name: [''],
      city: [''],
      state: [''],
      address: ['']
    });

    this.passwordForm = this.formBuilder.group({
      current_password: ['', Validators.required],
      new_password: ['', [Validators.required, Validators.minLength(6)]],
      confirm_password: ['', Validators.required]
    });

    this.passwordForm.valueChanges.subscribe(() => {
      this.passwordMismatch = this.passwordForm.get('new_password')?.value !== 
                               this.passwordForm.get('confirm_password')?.value;
    });
  }

  loadUserProfile(): void {
    const user = this.authService.getCurrentUser();
    this.user = user;
    if (user) {
      this.profileForm.patchValue({
        full_name: user.full_name || '',
        phone: user.phone || '',
        company_name: user.company_name || '',
        city: user.city || '',
        state: user.state || '',
        address: user.address || ''
      });
    }
  }

  saveProfile(): void {
    if (this.profileForm.valid) {
      this.isSaving = true;
      this.successMessage = '';
      this.errorMessage = '';
      
      const updates = this.profileForm.value;
      
      // Simulate API call
      setTimeout(() => {
        this.successMessage = 'Profile updated successfully!';
        this.isSaving = false;
      }, 1500);
    }
  }

  changePassword(): void {
    if (this.passwordForm.valid && !this.passwordMismatch) {
      this.isChangingPassword = true;
      this.successMessage = '';
      this.errorMessage = '';

      // Simulate API call
      setTimeout(() => {
        this.successMessage = 'Password changed successfully!';
        this.passwordForm.reset();
        this.isChangingPassword = false;
      }, 1500);
    }
  }

  savePreferences(): void {
    this.successMessage = 'Notification preferences saved!';
    setTimeout(() => {
      this.successMessage = '';
    }, 3000);
  }

  deleteAccount(): void {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      this.successMessage = 'Account deletion initiated. You will be logged out.';
      setTimeout(() => {
        // Logout user
        this.authService.logout();
      }, 2000);
    }
  }

  resetForm(): void {
    this.loadUserProfile();
  }

  resetPasswordForm(): void {
    this.passwordForm.reset();
    this.passwordMismatch = false;
  }
}
