export type UserRole = 'user' | 'admin';

export type BookingStatus = 'pending' | 'approved' | 'denied' | 'cancelled' | 'expired';

export type PaymentStatus = 'unpaid' | 'paid';

export interface Profile {
  id: string;
  role: UserRole;
  created_at: string;
}

export interface Booking {
  id: string;
  user_id: string;
  date: string;
  start_time: string;
  end_time: string;
  status: BookingStatus;
  payment_status: PaymentStatus;
  stripe_payment_intent_id: string | null;
  approved_at: string | null;
  payment_deadline: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookingWithProfile extends Booking {
  profiles: Pick<Profile, 'id'> & { email?: string };
}

export interface BlockedTime {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  reason: string;
  created_at: string;
}

export interface TimeSlot {
  date: string;
  startTime: string;
  endTime: string;
  available: boolean;
  status?: 'available' | 'pending' | 'booked' | 'blocked';
  bookingId?: string;
}
