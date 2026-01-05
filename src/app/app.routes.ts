import { Routes } from '@angular/router';
import { AuthGuard, RoleGuard, GuestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public routes
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadComponent: () => import('./features/public/pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'venues',
    loadComponent: () => import('./features/venues/pages/venue-list/venues.component').then(m => m.VenuesComponent)
  },

  // Auth routes (only for non-authenticated users)
  {
    path: 'auth',
    canActivate: [GuestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/pages/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () => import('./features/auth/pages/register/register.component').then(m => m.RegisterComponent)
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },

  // Customer routes
  {
    path: 'customer',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['customer'] },
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/pages/customer-dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'venues',
        loadComponent: () => import('./features/halls/pages/hall-list/venues.component').then(m => m.VenuesComponent)
      },
      {
        path: 'rooms/:id',
        loadComponent: () => import('./features/halls/pages/hall-details/room-details.component').then(m => m.RoomDetailsComponent)
      },
      {
        path: 'venues/:id',
        loadComponent: () => import('./features/venues/pages/venue-details/venue-details.component').then(m => m.VenueDetailsComponent)
      },
      {
        path: 'bookings',
        loadComponent: () => import('./features/bookings/pages/customer-bookings/bookings.component').then(m => m.BookingsComponent)
      },
      {
        path: 'wallet',
        loadComponent: () => import('./features/payments/pages/wallet/wallet.component').then(m => m.WalletComponent)
      },
      {
        path: 'contact',
        loadComponent: () => import('./features/support/pages/contact-us/contact-us.component').then(m => m.ContactUsComponent)
      },
      {
        path: 'book/:roomId',
        loadComponent: () => import('./features/bookings/pages/booking-form/booking-form.component').then(m => m.BookingFormComponent)
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },

  // Moderator routes
  {
    path: 'moderator',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['moderator'] },
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/pages/moderator-dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'venues',
        loadComponent: () => import('./features/venues/pages/venue-management/venues.component').then(m => m.VenuesComponent)
      },
      {
        path: 'venues/new',
        loadComponent: () => import('./features/venues/pages/venue-form/venue-form.component').then(m => m.VenueFormComponent)
      },
      {
        path: 'venues/:id/edit',
        loadComponent: () => import('./features/venues/pages/venue-form/venue-form.component').then(m => m.VenueFormComponent)
      },
      {
        path: 'venues/:id/rooms',
        loadComponent: () => import('./features/halls/pages/hall-management/venue-rooms.component').then(m => m.VenueRoomsComponent)
      },
      {
        path: 'bookings',
        loadComponent: () => import('./features/bookings/pages/moderator-bookings/bookings.component').then(m => m.BookingsComponent)
      },
      {
        path: 'analytics',
        loadComponent: () => import('./features/analytics/pages/analytics-dashboard/analytics.component').then(m => m.AnalyticsComponent)
      },
      {
        path: 'revenue',
        loadComponent: () => import('./features/analytics/pages/revenue-reports/revenue.component').then(m => m.RevenueComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/pages/moderator-settings/settings.component').then(m => m.SettingsComponent)
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },

  // Admin routes
  {
    path: 'admin',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['admin'] },
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/pages/admin-dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/users/pages/user-list/users.component').then(m => m.UsersComponent)
      },
      {
        path: 'venues',
        loadComponent: () => import('./features/venues/pages/venue-management/venues.component').then(m => m.VenuesComponent)
      },
      {
        path: 'bookings',
        loadComponent: () => import('./features/bookings/pages/admin-bookings/bookings.component').then(m => m.BookingsComponent)
      },
      {
        path: 'reports',
        loadComponent: () => import('./features/analytics/pages/admin-reports/reports.component').then(m => m.ReportsComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/pages/admin-settings/settings.component').then(m => m.SettingsComponent)
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },

  // Profile route (accessible to all authenticated users)
  {
    path: 'profile',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/users/pages/profile/profile.component').then(m => m.ProfileComponent)
  },

  // 404 route
  {
    path: '**',
    loadComponent: () => import('./features/public/pages/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];
