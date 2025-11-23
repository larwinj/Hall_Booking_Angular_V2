export interface User {
  id?: number;
  email: string;
  role: 'customer' | 'moderator' | 'admin';
  is_active: boolean;
  assigned_venue_id?: number;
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

// For frontend display - we'll map backend User to this
export interface UserProfile extends User {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

// Legacy interface for backward compatibility
export interface RegisterRequest {
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  password: string;
  role?: 'customer' | 'moderator';
}