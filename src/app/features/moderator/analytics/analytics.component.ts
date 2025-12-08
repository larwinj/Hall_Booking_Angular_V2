import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AnalyticsService, AnalyticsReport } from '../../../core/services/analytics.service';
import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { User } from '../../../core/models/user.model';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';

// Register Chart.js components
Chart.register(...registerables);

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ButtonComponent],
  templateUrl: './analytics.html',
  styleUrls: []
})
export class AnalyticsComponent implements OnInit {
  analytics: AnalyticsReport | null = null;
  daysToAnalyze: number = 7;
  isLoading = false;
  error = '';
  currentUser: User | null = null;

  // Chart instances
  private revenueChart: Chart | null = null;
  private roomBookingsChart: Chart | null = null;
  private bookingStatusChart: Chart | null = null;
  private occupancyChart: Chart | null = null;
  private peakHoursChart: Chart | null = null;

  constructor(
    private analyticsService: AnalyticsService,
    private authService: AuthService,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user && user.assigned_venue_id) {
        this.loadAnalytics();
      } else {
        this.isLoading = false;
        this.cd.detectChanges();
      }
    });
  }

  ngOnDestroy(): void {
    // Clean up charts
    this.destroyCharts();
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

        // Initialize charts after data is loaded
        setTimeout(() => this.initializeCharts(), 100);
      },
      error: (err) => {
        console.error('Error loading analytics:', err);
        this.error = 'Failed to load analytics data';
        this.isLoading = false;
        this.cd.detectChanges();
      }
    });
  }

  refreshData(): void {
    this.destroyCharts();
    this.loadAnalytics();
  }

  private destroyCharts(): void {
    if (this.revenueChart) this.revenueChart.destroy();
    if (this.roomBookingsChart) this.roomBookingsChart.destroy();
    if (this.bookingStatusChart) this.bookingStatusChart.destroy();
    if (this.occupancyChart) this.occupancyChart.destroy();
    if (this.peakHoursChart) this.peakHoursChart.destroy();
  }

  private initializeCharts(): void {
    if (!this.analytics) return;

    this.createRevenueChart();
    this.createRoomBookingsChart();
    this.createBookingStatusChart();
    this.createOccupancyChart();
    this.createPeakHoursChart();
  }

  private createRevenueChart(): void {
    const canvas = document.getElementById('revenueChart') as HTMLCanvasElement;
    if (!canvas || !this.analytics?.daily_breakdown) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const labels = this.analytics.daily_breakdown.map(d => this.formatDate(d.date));
    const data = this.analytics.daily_breakdown.map(d => d.revenue);

    this.revenueChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Daily Revenue',
          data: data,
          borderColor: 'rgb(147, 51, 234)',
          backgroundColor: 'rgba(147, 51, 234, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top'
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const value = context.parsed.y;
                return value !== null ? `Revenue: $${value.toFixed(2)}` : 'Revenue: $0.00';
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value) => '$' + value
            }
          }
        }
      }
    });
  }

  private createRoomBookingsChart(): void {
    const canvas = document.getElementById('roomBookingsChart') as HTMLCanvasElement;
    if (!canvas || !this.analytics?.room_performance) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const labels = this.analytics.room_performance.map(r => r.room_name);
    const data = this.analytics.room_performance.map(r => r.total_bookings);

    this.roomBookingsChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Bookings',
          data: data,
          backgroundColor: [
            'rgba(147, 51, 234, 0.8)',
            'rgba(59, 130, 246, 0.8)',
            'rgba(16, 185, 129, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(239, 68, 68, 0.8)'
          ],
          borderColor: [
            'rgb(147, 51, 234)',
            'rgb(59, 130, 246)',
            'rgb(16, 185, 129)',
            'rgb(245, 158, 11)',
            'rgb(239, 68, 68)'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1
            }
          }
        }
      }
    });
  }

  private createBookingStatusChart(): void {
    const canvas = document.getElementById('bookingStatusChart') as HTMLCanvasElement;
    if (!canvas || !this.analytics) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const confirmed = this.analytics.total_bookings;
    const cancelled = this.analytics.cancelled_bookings;
    const rescheduled = this.analytics.rescheduled_bookings;

    this.bookingStatusChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Confirmed', 'Cancelled', 'Rescheduled'],
        datasets: [{
          data: [confirmed, cancelled, rescheduled],
          backgroundColor: [
            'rgba(16, 185, 129, 0.8)',
            'rgba(239, 68, 68, 0.8)',
            'rgba(245, 158, 11, 0.8)'
          ],
          borderColor: [
            'rgb(16, 185, 129)',
            'rgb(239, 68, 68)',
            'rgb(245, 158, 11)'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }

  private createOccupancyChart(): void {
    const canvas = document.getElementById('occupancyChart') as HTMLCanvasElement;
    if (!canvas || !this.analytics?.room_performance) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const labels = this.analytics.room_performance.map(r => r.room_name);
    const data = this.analytics.room_performance.map(r => r.occupancy_rate);

    this.occupancyChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Occupancy Rate (%)',
          data: data,
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 2
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 100,
            ticks: {
              callback: (value) => value + '%'
            }
          }
        }
      }
    });
  }

  private createPeakHoursChart(): void {
    const canvas = document.getElementById('peakHoursChart') as HTMLCanvasElement;
    if (!canvas || !this.analytics?.peak_hours) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const labels = this.analytics.peak_hours.map(h => h.hour);
    const data = this.analytics.peak_hours.map(h => h.bookings);

    this.peakHoursChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Bookings',
          data: data,
          backgroundColor: 'rgba(245, 158, 11, 0.8)',
          borderColor: 'rgb(245, 158, 11)',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1
            }
          }
        }
      }
    });
  }

  formatCurrency(value: any): string {
    const num = Number(value) || 0;
    return '$' + num.toFixed(2);
  }

  formatNumber(value: any, decimals: number = 2): string {
    const num = Number(value) || 0;
    return num.toFixed(decimals);
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}

