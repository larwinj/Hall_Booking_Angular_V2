import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonComponent],
  template: `
    <!-- Hero Section -->
    <section id="home" class="hero-section relative min-h-screen pb-16 overflow-hidden flex justify-center items-center hero-bg">
      <div class="absolute inset-0 bg-gradient-to-b from-black/75 via-black/65 to-black/70 z-10"></div>
      <div class="relative z-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center py-12 sm:py-16">
            <h1 class="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-6 animate-fade-in leading-tight drop-shadow-xl tracking-tight">
              Discover Your Perfect
              <span class="block gradient-text font-extrabold">Event Space</span>
            </h1>
            <p class="text-lg sm:text-xl md:text-2xl text-gray-100 mb-8 sm:mb-12 animate-slide-up max-w-3xl mx-auto drop-shadow-lg font-medium">
              Unlock premium venues for unforgettable occasions, from intimate gatherings to grand celebrations with VenueVista.
            </p>
          </div>
          
          <div class="max-w-4xl mx-auto">
            <div class="search-form bg-white/15 backdrop-blur-md rounded-2xl shadow-2xl glass-effect animate-slide-up border border-white/30 p-4 sm:p-6">
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div class="space-y-2">
                  <label class="block text-xl font-semibold text-white">Date</label>
                  <input type="date" class="w-full px-4 py-3 bg-white/80 text-black border border-white/40 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300 placeholder-gray-200">
                </div>
                <div class="space-y-2">
                  <label class="block text-xl font-semibold text-white">Check In</label>
                  <input type="time" class="w-full px-4 py-3 bg-white/80 text-black border border-white/40 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300 placeholder-gray-200">
                </div>
                <div class="space-y-2">
                  <label class="block text-xl font-semibold text-white">Check Out</label>
                  <input type="time" class="w-full px-4 py-3 bg-white/80 text-black border border-white/40 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300 placeholder-gray-200">
                </div>
                <div class="space-y-2">
                  <label class="block text-xl font-semibold text-white">Category</label>
                  <select class="w-full px-4 py-3 bg-white/80 text-black border border-white/40 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300 placeholder-gray-200">
                    <option value="">Select a category</option>
                    <option value="compact">Compact Hall</option>
                    <option value="classic">Classic Hall</option>
                    <option value="grand">Grand Hall</option>
                  </select>
                </div>
                <div class="space-y-2">
                  <label class="block text-xl font-semibold text-white">Location</label>
                  <input type="text" placeholder="Enter city..." class="w-full px-4 py-3 bg-white/80 text-black border border-white/40 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300 placeholder-gray-400">
                </div>
              </div>
              
              <div class="mt-6 flex space-x-4">
                <app-button
                  variant="primary"
                  size="lg"
                  (click)="searchVenues()"
                  class="flex-1"
                >
                  <i class="fas fa-search mr-2"></i>
                  Search Venues
                </app-button>
                <app-button
                  variant="outline"
                  size="lg"
                  (click)="exploreAll()"
                >
                  <i class="fas fa-compass mr-2"></i>
                  Explore All
                </app-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section id="features" class="py-16 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center">
          <h2 class="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Why Choose VenueVista?
          </h2>
          <p class="mt-4 text-xl text-gray-600">
            Everything you need to find and book the perfect venue for your event
          </p>
        </div>

        <div class="mt-16">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div class="text-center animate-fade-in">
              <div class="mx-auto h-16 w-16 flex items-center justify-center rounded-md bg-primary-800 text-white">
                <i class="fas fa-search text-2xl"></i>
              </div>
              <h3 class="mt-6 text-lg font-medium text-gray-900">Easy Search</h3>
              <p class="mt-2 text-base text-gray-500">
                Find venues by location, capacity, amenities, and more with our powerful search filters.
              </p>
            </div>

            <div class="text-center animate-fade-in" style="animation-delay: 0.1s">
              <div class="mx-auto h-16 w-16 flex items-center justify-center rounded-md bg-primary-800 text-white">
                <i class="fas fa-calendar-check text-2xl"></i>
              </div>
              <h3 class="mt-6 text-lg font-medium text-gray-900">Instant Booking</h3>
              <p class="mt-2 text-base text-gray-500">
                Book your venue instantly with our secure online booking system and real-time availability.
              </p>
            </div>

            <div class="text-center animate-fade-in" style="animation-delay: 0.2s">
              <div class="mx-auto h-16 w-16 flex items-center justify-center rounded-md bg-primary-800 text-white">
                <i class="fas fa-shield-alt text-2xl"></i>
              </div>
              <h3 class="mt-6 text-lg font-medium text-gray-900">Secure Payments</h3>
              <p class="mt-2 text-base text-gray-500">
                Your payments are protected with industry-leading security and encryption technology.
              </p>
            </div>

            <div class="text-center animate-fade-in" style="animation-delay: 0.3s">
              <div class="mx-auto h-16 w-16 flex items-center justify-center rounded-md bg-primary-800 text-white">
                <i class="fas fa-headset text-2xl"></i>
              </div>
              <h3 class="mt-6 text-lg font-medium text-gray-900">24/7 Support</h3>
              <p class="mt-2 text-base text-gray-500">
                Our dedicated support team is available around the clock to help with your booking needs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="bg-primary-800">
      <div class="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:py-16 lg:px-8 lg:flex lg:items-center lg:justify-between">
        <h2 class="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          <span class="block">Ready to find your perfect venue?</span>
          <span class="block text-accent">Start your search today.</span>
        </h2>
        <div class="mt-8 flex lg:mt-0 lg:flex-shrink-0">
          <div class="inline-flex rounded-md shadow">
            <app-button
              variant="primary"
              size="lg"
              (click)="getStarted()"
              class="bg-white text-primary-800 hover:bg-gray-50"
            >
              Get Started
            </app-button>
          </div>
          <div class="ml-3 inline-flex rounded-md shadow">
            <app-button
              variant="outline"
              size="lg"
              (click)="learnMore()"
              class="border-white text-white hover:bg-white hover:text-primary-800"
            >
              Learn More
            </app-button>
          </div>
        </div>
      </div>
    </section>
  `,
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  
  constructor(private router: Router) {}

  searchVenues(): void {
    // Navigate to venues page with search parameters
    this.router.navigate(['/venues']);
  }

  exploreAll(): void {
    this.router.navigate(['/venues']);
  }

  getStarted(): void {
    this.router.navigate(['/auth/register']);
  }

  learnMore(): void {
    // Scroll to features section or navigate to about page
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  }
}