// Room and related interfaces matching backend API responses

export interface Room {
    id: number;
    venue_id: number;
    name: string;
    type: string;
    capacity: number;
    rate_per_hour: number;
    amenities: string[];
    description?: string;
    room_images: string[];
    is_active?: boolean;
    created_at: string;
    updated_at?: string;
    status?: boolean; // true = Available, false = Not Available
    venue_name?: string; // Venue name from backend

    // Populated from relationships
    venue?: Venue;
    addons?: Addon[];
}

export interface Venue {
    id: number;
    name: string;
    address: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
    description?: string;
    contact_phone?: string;
    contact_email?: string;
    is_active: boolean;
    created_at: string;
    updated_at?: string;
}

export interface Addon {
    id: number;
    venue_id: number;
    room_id?: number;
    name: string;
    description: string;
    price: number;
    is_active?: boolean;
    created_at?: string;
}

export interface Review {
    id: number;
    room_id: number;
    user_id: number;
    rating: number;
    comment: string;
    created_at: string;
    updated_at?: string;

    // Populated from relationships
    user?: {
        id: number;
        firstName: string;
        lastName: string;
    };
}

export interface SearchFilters {
    city?: string;
    venue_name?: string;
    date?: string;  // YYYY-MM-DD format
    start_time?: string;  // HH:MM format
    end_time?: string;  // HH:MM format
    capacity?: number;
    room_type?: string;
}

export interface AvailableSlot {
    start_time: string;  // ISO time format
    end_time: string;    // ISO time format
}

export interface UnavailableSlot {
    start_time: string;  // ISO time format
    end_time: string;    // ISO time format
    status: string;
}

export interface RoomAvailabilityResponse {
    room_id: number;
    date: string;
    available_slots: AvailableSlot[];
}

export interface RoomUnavailabilityResponse {
    room_id: number;
    date: string;
    unavailable_slots: UnavailableSlot[];
}
