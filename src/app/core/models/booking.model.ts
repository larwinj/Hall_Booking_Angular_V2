export interface Booking {
  id?: number;
  userId: number;
  venueId: number;
  roomId: number;
  date: string;
  checkInTime: string;
  checkOutTime: string;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  address: string;
  purpose: string;
  beverage: 'yes' | 'no';
  beverages?: BeverageSelection;
  bookedOn?: string;
  totalCost: number;
  status: 'booked' | 'completed' | 'cancelled' | 'pending';
  createdAt?: Date;
  updatedAt?: Date;
  
  // Additional fields for display
  venueName?: string;
  roomName?: string;
  customerName?: string;
}

export interface BeverageSelection {
  tea?: number;
  coffee?: number;
  juice?: number;
  water?: number;
  snacks?: number;
}

export interface BookingRequest {
  venueId: number;
  roomId: number;
  date: string;
  checkInTime: string;
  checkOutTime: string;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  address: string;
  purpose: string;
  beverage: 'yes' | 'no';
  beverages?: BeverageSelection;
}

export interface BookingStats {
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  monthlyRevenue: number;
}