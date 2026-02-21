export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: 'user' | 'admin';
          created_at: string;
        };
        Insert: {
          id: string;
          role?: 'user' | 'admin';
          created_at?: string;
        };
        Update: {
          id?: string;
          role?: 'user' | 'admin';
          created_at?: string;
        };
      };
      bookings: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          start_time: string;
          end_time: string;
          status: 'pending' | 'approved' | 'denied' | 'cancelled' | 'expired';
          payment_status: 'unpaid' | 'paid';
          stripe_payment_intent_id: string | null;
          approved_at: string | null;
          payment_deadline: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          start_time: string;
          end_time: string;
          status?: 'pending' | 'approved' | 'denied' | 'cancelled' | 'expired';
          payment_status?: 'unpaid' | 'paid';
          stripe_payment_intent_id?: string | null;
          approved_at?: string | null;
          payment_deadline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          start_time?: string;
          end_time?: string;
          status?: 'pending' | 'approved' | 'denied' | 'cancelled' | 'expired';
          payment_status?: 'unpaid' | 'paid';
          stripe_payment_intent_id?: string | null;
          approved_at?: string | null;
          payment_deadline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      blocked_times: {
        Row: {
          id: string;
          date: string;
          start_time: string;
          end_time: string;
          reason: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          start_time: string;
          end_time: string;
          reason?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          start_time?: string;
          end_time?: string;
          reason?: string;
          created_at?: string;
        };
      };
    };
    Functions: {
      get_available_slots: {
        Args: {
          p_start_date: string;
          p_end_date: string;
        };
        Returns: {
          slot_date: string;
          slot_start_time: string;
          slot_end_time: string;
          is_booked: boolean;
          is_blocked: boolean;
          booking_id: string | null;
          booking_status: string | null;
          booking_payment_status: string | null;
        }[];
      };
    };
  };
}
