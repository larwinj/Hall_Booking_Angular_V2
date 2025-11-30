// Backend API Response Models
export interface Booking {
  id: number;
  room_id: number;
  start_time: string;  // ISO datetime string
  end_time: string;    // ISO datetime string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  total_cost: number;
  booking_code: string;
  rescheduled: boolean;
  created_at: string;
  updated_at: string;

  // Populated from relationships
  room?: any;
  customers?: BookingCustomer[];
  addons?: BookingAddon[];
}

export interface BookingCustomer {
  id?: number;
  booking_id?: number;
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  address: string;
  phone: string;
}

export interface BookingAddon {
  id?: number;
  booking_id?: number;
  addon_id: number;
  quantity: number;
  subtotal: number;
}

// Frontend Form Models
export interface BookingFormData {
  roomId: number;
  venueId: number;
  date: string;  // YYYY-MM-DD
  checkInTime: string;  // HH:MM
  checkOutTime: string;  // HH:MM
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  purpose: string;
  selectedAddons: { addon_id: number; quantity: number; name?: string; price?: number }[];
}

// Backend API Request Models
export interface BookingCreateRequest {
  room_id: number;
  start_time: string;  // ISO datetime: "2024-12-15T14:00:00Z"
  end_time: string;    // ISO datetime: "2024-12-15T18:00:00Z"
  customers: {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    address: string;
    phone: string;
  }[];
  addons: {
    addon_id: number;
    quantity: number;
  }[];
}

export interface BookingRescheduleRequest {
  new_date: string;  // YYYY-MM-DD
  new_start_time: string;  // HH:MM
  new_end_time: string;    // HH:MM
  new_room_id?: number;
  reason?: string;
}

export interface BookingCancelRequest {
  reason: string;
}

export interface BookingStats {
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  monthlyRevenue: number;
}