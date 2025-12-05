import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AnalyticsService, AnalyticsReport, MonthlyReport } from '../../../core/services/analytics.service';
import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ButtonComponent],
  template: `
    <div class="p-6 bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Analytics & Performance</h1>
        <p class="text-gray-600 mt-1">Track your venue performance and metrics</p>
      </div>

      <!-- Period Selector -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Select Month</label>
            <input 
              type="month" 
              [(ngModel)]="selectedMonth"
              (change)="loadMonthlyReport()"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Days to Analyze</label>
            <select 
              [(ngModel)]="daysToAnalyze"
              (change)="loadAnalytics()"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="7">Last 7 Days</option>
              <option value="14">Last 14 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
            </select>
          </div>
          <div class="flex items-end">
            <app-button 
              variant="primary" 
              [fullWidth]="true"
              (click)="refreshData()">
              <i class="fas fa-sync-alt mr-2"></i> Refresh
            </app-button>
          </div>
        </div>
      </div>

      <!-- Key Metrics -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-purple-500">
          <p class="text-gray-600 text-sm">Total Bookings</p>
          <p class="text-3xl font-bold text-purple-600">{{ analytics?.total_bookings || 0 }}</p>
          <p class="text-xs text-gray-500 mt-1">In selected period</p>
        </div>
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-green-500">
          <p class="text-gray-600 text-sm">Total Revenue</p>
            <p class="text-3xl font-bold text-green-600">{{ formatCurrency(analytics?.total_revenue) }}</p>
          <p class="text-xs text-gray-500 mt-1">Generated income</p>
        </div>
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-blue-500">
          <p class="text-gray-600 text-sm">Occupancy Rate</p>
          <p class="text-3xl font-bold text-blue-600">{{ formatNumber(analytics?.occupancy_rate, 1) || '0' }}%</p>
          <p class="text-xs text-gray-500 mt-1">Room utilization</p>
        </div>
        <div class="bg-white rounded-xl shadow-lg p-6 border-t-4 border-yellow-500">
          <p class="text-gray-600 text-sm">Avg Rating</p>
          <p class="text-3xl font-bold text-yellow-600">{{ formatNumber(analytics?.average_rating, 1) || '0' }}/5</p>
          <p class="text-xs text-gray-500 mt-1">Customer satisfaction</p>
        </div>
      </div>

      <!-- Monthly Report -->
      <div *ngIf="monthlyReport" class="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">Monthly Report - {{ selectedMonth }}</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-purple-50 rounded-lg p-4 border-l-4 border-purple-500">
            <p class="text-gray-600 text-sm">Month's Bookings</p>
            <p class="text-3xl font-bold text-purple-600">{{ monthlyReport.total_bookings }}</p>
          </div>
          <div class="bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
            <p class="text-gray-600 text-sm">Month's Revenue</p>
              <p class="text-2xl font-bold text-green-600">{{ formatCurrency(monthlyReport.total_revenue) }}</p>
          </div>
          <div class="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-500">
            <p class="text-gray-600 text-sm">Occupancy Rate</p>
            <p class="text-3xl font-bold text-blue-600">{{ formatNumber(monthlyReport.occupancy_rate, 1) || '0' }}%</p>
          </div>
        </div>
      </div>

      <!-- Peak Hours -->
      <div *ngIf="analytics && analytics.peak_hours && analytics.peak_hours.length > 0" class="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 class="text-2xl font-bold text-gray-900 mb-4">Peak Booking Hours</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div *ngFor="let hour of analytics.peak_hours" class="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg p-4 text-center border border-purple-200">
            <p class="text-2xl font-bold text-purple-600">{{ hour }}</p>
            <p class="text-xs text-gray-600">Peak time</p>
          </div>
        </div>
      </div>

      <!-- Top Add-ons -->
      <div *ngIf="analytics && analytics.top_addons && analytics.top_addons.length > 0" class="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 class="text-2xl font-bold text-gray-900 mb-4">Top Add-ons</h2>
        <div class="space-y-3">
          <div *ngFor="let addon of analytics.top_addons" class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div class="flex items-center gap-3">
              <div class="w-3 h-3 bg-purple-600 rounded-full"></div>
              <span class="font-medium text-gray-900">{{ addon.addon_name }}</span>
            </div>
            <span class="bg-purple-100 text-purple-800 px-3 py-1 rounded-full font-semibold">{{ addon.count }} orders</span>
          </div>
        </div>
      </div>

      <!-- Booking Trend Chart (Text-based) -->
      <div *ngIf="analytics && analytics.booking_trend && analytics.booking_trend.length > 0" class="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 class="text-2xl font-bold text-gray-900 mb-4">Booking Trend</h2>
        <div class="space-y-3">
          <div *ngFor="let trend of analytics.booking_trend" class="flex items-center gap-3">
            <div class="w-24 text-sm font-medium text-gray-600">{{ trend.date }}</div>
            <div class="flex-1 bg-gray-200 rounded-full h-2 relative">
              <div 
                class="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full"
                [style.width.%]="(trend.count / getMaxBookings() * 100)"
              ></div>
            </div>
            <div class="w-12 text-right font-semibold text-gray-900">{{ trend.count }}</div>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="isLoading" class="text-center py-8">
        <p class="text-gray-500">Loading analytics...</p>
      </div>

      <!-- Error -->
      <div *ngIf="error" class="bg-red-50 border border-red-200 rounded-xl shadow-lg p-6">
        <p class="text-red-700">{{ error }}</p>
      </div>
    </div>
  `,
  styleUrls: []
})
export class AnalyticsComponent implements OnInit {
  analytics: AnalyticsReport | null = null;
  monthlyReport: MonthlyReport | null = null;
  selectedMonth: string = this.getCurrentMonth();
  daysToAnalyze: number = 7;
  isLoading = false;
  error = '';
  currentUser: User | null = null;

  constructor(
    private analyticsService: AnalyticsService,
    private authService: AuthService,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    // Get current user and use their assigned_venue_id
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user && user.assigned_venue_id) {
        this.loadAnalytics();
        this.loadMonthlyReport();
      } else {
        this.isLoading = false;
        this.cd.detectChanges();
      }
    });
  }

  loadAnalytics(): void {
    if (!this.currentUser || !this.currentUser.assigned_venue_id) {
      this.error = 'No venue assigned to this account';
      this.cd.detectChanges();
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.cd.detectChanges();
    this.analyticsService.getVenueAnalytics(this.currentUser.assigned_venue_id, this.daysToAnalyze).subscribe({
      next: (data) => {
        this.analytics = data;
        this.isLoading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading analytics:', err);
        this.error = 'Failed to load analytics data';
        this.isLoading = false;
        this.cd.detectChanges();
      }
    });
  }

  loadMonthlyReport(): void {
    this.analyticsService.getMonthlyReport(this.selectedMonth).subscribe({
      next: (data) => {
        this.monthlyReport = data;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading monthly report:', err);
        // Don't show error as this endpoint might not be available
        this.cd.detectChanges();
      }
    });
  }

  refreshData(): void {
    this.loadAnalytics();
    this.loadMonthlyReport();
  }

  getCurrentMonth(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  getMaxBookings(): number {
    if (!this.analytics?.booking_trend || this.analytics.booking_trend.length === 0) {
      return 1;
    }
    return Math.max(...this.analytics.booking_trend.map(t => t.count));
  }

  formatCurrency(value: any): string {
    const num = Number(value) || 0;
    return '$' + num.toFixed(2);
  }

  formatNumber(value: any, decimals: number = 2): string {
    const num = Number(value) || 0;
    return num.toFixed(decimals);
  }
}
