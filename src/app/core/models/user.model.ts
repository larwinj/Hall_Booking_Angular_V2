export interface User {
  id?: number;
  email: string;
  role: 'customer' | 'moderator' | 'admin';
  is_active: boolean;
  assigned_venue_id?: number;
  token_version?: number;
  full_name?: string;
  phone?: string;
  company_name?: string;
  city?: string;
  state?: string;
  address?: string;
}

export interface UserCreate {
  email: string;
  password: string;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: 'bearer';
}

export interface LoginRequest {
  username: string; // Backend uses 'username' field for email
  password: string;
}

// Venue interface for moderator registration
export interface VenueCreate {
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  description?: string;
}

// Moderator registration payload
export interface ModeratorRegistration {
  user: UserCreate;
  venue: VenueCreate;
}

// For frontend display - we'll map backend User to this
export interface UserProfile extends User {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

// Frontend registration interface
export interface RegisterRequest {
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  password: string;
  role?: 'customer' | 'moderator';
  // For moderator registration
  venue?: {
    name?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    postal_code?: string;
    description?: string;
  };
}