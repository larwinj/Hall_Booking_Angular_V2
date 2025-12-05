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
    loadComponent: () => import('./features/public/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'venues',
    loadComponent: () => import('./features/public/venues/venues.component').then(m => m.VenuesComponent)
  },

  // Auth routes (only for non-authenticated users)
  {
    path: 'auth',
    canActivate: [GuestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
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
        loadComponent: () => import('./features/customer/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'venues',
        loadComponent: () => import('./features/customer/venues/venues.component').then(m => m.VenuesComponent)
      },
      {
        path: 'rooms/:id',
        loadComponent: () => import('./features/customer/room-details/room-details.component').then(m => m.RoomDetailsComponent)
      },
      {
        path: 'venues/:id',
        loadComponent: () => import('./features/customer/venue-details/venue-details.component').then(m => m.VenueDetailsComponent)
      },
      {
        path: 'bookings',
        loadComponent: () => import('./features/customer/bookings/bookings.component').then(m => m.BookingsComponent)
      },
      {
        path: 'wallet',
        loadComponent: () => import('./features/customer/wallet/wallet.component').then(m => m.WalletComponent)
      },
      {
        path: 'book/:roomId',
        loadComponent: () => import('./features/customer/booking-form/booking-form.component').then(m => m.BookingFormComponent)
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
        loadComponent: () => import('./features/moderator/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'venues',
        loadComponent: () => import('./features/moderator/venues/venues.component').then(m => m.VenuesComponent)
      },
      {
        path: 'venues/new',
        loadComponent: () => import('./features/moderator/venue-form/venue-form.component').then(m => m.VenueFormComponent)
      },
      {
        path: 'venues/:id/edit',
        loadComponent: () => import('./features/moderator/venue-form/venue-form.component').then(m => m.VenueFormComponent)
      },
      {
        path: 'venues/:id/rooms',
        loadComponent: () => import('./features/moderator/venue-rooms/venue-rooms.component').then(m => m.VenueRoomsComponent)
      },
      {
        path: 'bookings',
        loadComponent: () => import('./features/moderator/bookings/bookings.component').then(m => m.BookingsComponent)
      },
      {
        path: 'analytics',
        loadComponent: () => import('./features/moderator/analytics/analytics.component').then(m => m.AnalyticsComponent)
      },
      {
        path: 'revenue',
        loadComponent: () => import('./features/moderator/revenue/revenue.component').then(m => m.RevenueComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/moderator/settings/settings.component').then(m => m.SettingsComponent)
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
        loadComponent: () => import('./features/admin/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/admin/users/users.component').then(m => m.UsersComponent)
      },
      {
        path: 'venues',
        loadComponent: () => import('./features/admin/venues/venues.component').then(m => m.VenuesComponent)
      },
      {
        path: 'bookings',
        loadComponent: () => import('./features/admin/bookings/bookings.component').then(m => m.BookingsComponent)
      },
      {
        path: 'reports',
        loadComponent: () => import('./features/admin/reports/reports.component').then(m => m.ReportsComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/admin/settings/settings.component').then(m => m.SettingsComponent)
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
    loadComponent: () => import('./features/shared/profile/profile.component').then(m => m.ProfileComponent)
  },

  // 404 route
  {
    path: '**',
    loadComponent: () => import('./features/public/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];
