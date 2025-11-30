export interface Venue {
  id?: number;
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  zipCode?: string;
  images?: string[];
  ownerId: number; // Moderator/Owner ID
  isActive?: boolean;
  capacity?: number;
  priceRange?: string;
  amenities?: string[];
  createdAt?: Date;
  updatedAt?: Date;
  rooms?: Room[];
}

export interface Room {
  id?: number;
  roomNumber: string;
  venueId: number;
  name: string;
  capacity: number;
  pricePerHour: number;
  amenities: string[];
  images?: string[];
  isActive?: boolean;
  description?: string;
  category?: 'compact' | 'classic' | 'grand';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SearchFilters {
  city?: string;
  checkInDate?: string;
  checkInTime?: string;
  checkOutTime?: string;
  capacity?: number;
  minPrice?: number;
  maxPrice?: number;
  amenities?: string[];
  category?: string;
}