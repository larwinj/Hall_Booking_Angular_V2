import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService, User } from '../../../core/services/auth.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-moderator-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ButtonComponent],
  template: `
    <div class="p-6 bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Settings & Profile</h1>
        <p class="text-gray-600 mt-1">Manage your account and preferences</p>
      </div>

      <!-- Profile Information Tab -->
      <div class="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
        <div class="px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 border-b border-gray-200">
          <h2 class="text-lg font-bold text-white">Profile Information</h2>
        </div>
        <div class="p-6">
          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Name -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <input 
                  type="text" 
                  formControlName="full_name"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter full name"
                >
                <p *ngIf="profileForm.get('full_name')?.invalid && profileForm.get('full_name')?.touched" class="text-red-600 text-sm mt-1">
                  Name is required
                </p>
              </div>

              <!-- Email (Read-only) -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                <input 
                  type="email" 
                  [value]="user?.email"
                  disabled
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
                >
                <p class="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              <!-- Phone -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                <input 
                  type="tel" 
                  formControlName="phone"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter phone number"
                >
              </div>

              <!-- Company -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Company Name</label>
                <input 
                  type="text" 
                  formControlName="company_name"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter company name"
                >
              </div>

              <!-- City -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">City</label>
                <input 
                  type="text" 
                  formControlName="city"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter city"
                >
              </div>

              <!-- State -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">State</label>
                <input 
                  type="text" 
                  formControlName="state"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter state"
                >
              </div>
            </div>

            <!-- Address -->
            <div class="mt-6">
              <label class="block text-sm font-semibold text-gray-700 mb-2">Address</label>
              <textarea 
                formControlName="address"
                rows="3"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Enter address"
              ></textarea>
            </div>

            <!-- Action Buttons -->
            <div class="mt-6 flex gap-4">
              <app-button 
                variant="primary"
                [disabled]="!profileForm.valid || isSaving"
                (click)="saveProfile()">
                {{ isSaving ? 'Saving...' : 'Save Changes' }}
              </app-button>
              <app-button 
                variant="outline"
                (click)="resetForm()">
                Cancel
              </app-button>
            </div>
          </form>
        </div>
      </div>

      <!-- Change Password -->
      <div class="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
        <div class="px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 border-b border-gray-200">
          <h2 class="text-lg font-bold text-white">Change Password</h2>
        </div>
        <div class="p-6">
          <form [formGroup]="passwordForm" (ngSubmit)="changePassword()">
            <div class="space-y-4">
              <!-- Current Password -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Current Password</label>
                <input 
                  type="password" 
                  formControlName="current_password"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter current password"
                >
                <p *ngIf="passwordForm.get('current_password')?.invalid && passwordForm.get('current_password')?.touched" class="text-red-600 text-sm mt-1">
                  Current password is required
                </p>
              </div>

              <!-- New Password -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                <input 
                  type="password" 
                  formControlName="new_password"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter new password"
                >
                <p class="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
                <p *ngIf="passwordForm.get('new_password')?.invalid && passwordForm.get('new_password')?.touched" class="text-red-600 text-sm mt-1">
                  Password must be at least 6 characters
                </p>
              </div>

              <!-- Confirm Password -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
                <input 
                  type="password" 
                  formControlName="confirm_password"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Confirm new password"
                >
                <p *ngIf="passwordMismatch" class="text-red-600 text-sm mt-1">
                  Passwords do not match
                </p>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="mt-6 flex gap-4">
              <app-button 
                variant="primary"
                [disabled]="!passwordForm.valid || passwordMismatch || isChangingPassword"
                (click)="changePassword()">
                {{ isChangingPassword ? 'Updating...' : 'Update Password' }}
              </app-button>
              <app-button 
                variant="outline"
                (click)="resetPasswordForm()">
                Cancel
              </app-button>
            </div>
          </form>
        </div>
      </div>

      <!-- Notification Preferences -->
      <div class="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
        <div class="px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 border-b border-gray-200">
          <h2 class="text-lg font-bold text-white">Notification Preferences</h2>
        </div>
        <div class="p-6">
          <div class="space-y-4">
            <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
              <div>
                <p class="font-semibold text-gray-900">Email Notifications</p>
                <p class="text-sm text-gray-600">Receive updates about bookings and payments</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  [(ngModel)]="preferences.emailNotifications"
                  (change)="savePreferences()"
                  class="sr-only peer"
                >
                <div class="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
              <div>
                <p class="font-semibold text-gray-900">SMS Notifications</p>
                <p class="text-sm text-gray-600">Receive SMS alerts for urgent matters</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  [(ngModel)]="preferences.smsNotifications"
                  (change)="savePreferences()"
                  class="sr-only peer"
                >
                <div class="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
              <div>
                <p class="font-semibold text-gray-900">Weekly Reports</p>
                <p class="text-sm text-gray-600">Receive weekly performance summaries</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  [(ngModel)]="preferences.weeklyReports"
                  (change)="savePreferences()"
                  class="sr-only peer"
                >
                <div class="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
              <div>
                <p class="font-semibold text-gray-900">Marketing Emails</p>
                <p class="text-sm text-gray-600">Receive promotional and feature updates</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  [(ngModel)]="preferences.marketingEmails"
                  (change)="savePreferences()"
                  class="sr-only peer"
                >
                <div class="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Account Actions -->
      <div class="bg-white rounded-xl shadow-lg overflow-hidden">
        <div class="px-6 py-4 bg-gradient-to-r from-red-600 to-pink-600 border-b border-gray-200">
          <h2 class="text-lg font-bold text-white">Danger Zone</h2>
        </div>
        <div class="p-6">
          <div class="flex items-center justify-between p-4 border border-red-200 rounded-lg bg-red-50">
            <div>
              <p class="font-semibold text-gray-900">Delete Account</p>
              <p class="text-sm text-gray-600">Permanently delete your account and all associated data</p>
            </div>
            <app-button 
              variant="danger"
              (click)="deleteAccount()">
              Delete
            </app-button>
          </div>
        </div>
      </div>

      <!-- Messages -->
      <div *ngIf="successMessage" class="mt-8 p-4 bg-green-100 text-green-800 rounded-lg">
        {{ successMessage }}
      </div>
      <div *ngIf="errorMessage" class="mt-8 p-4 bg-red-100 text-red-800 rounded-lg">
        {{ errorMessage }}
      </div>
    </div>
  `,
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
