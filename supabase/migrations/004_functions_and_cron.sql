-- Migration 4: Availability function and payment expiration function
-- Run this in Supabase SQL Editor after migration 003
--
-- NOTE: If you already ran the old version of this migration, first drop the old function:
--   DROP FUNCTION IF EXISTS public.get_available_slots(DATE, DATE);

-- Function to get available slots for a date range
-- Returns all hourly slots (8 AM - 11 PM) with booking/blocked status
CREATE OR REPLACE FUNCTION public.get_available_slots(
  p_start_date DATE,
  p_end_date DATE
)
RETURNS TABLE (
  slot_date DATE,
  slot_start_time TIME,
  slot_end_time TIME,
  is_booked BOOLEAN,
  is_blocked BOOLEAN,
  booking_id UUID,
  booking_status TEXT,
  booking_payment_status TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  WITH time_slots AS (
    -- Generate hours 8-22 as integers, then cast to TIME
    SELECT
      make_time(h, 0, 0) AS start_t,
      make_time(h + 1, 0, 0) AS end_t
    FROM generate_series(8, 22) AS h
  ),
  date_range AS (
    SELECT d::DATE AS slot_d
    FROM generate_series(p_start_date, p_end_date, INTERVAL '1 day') d
  ),
  all_slots AS (
    SELECT dr.slot_d, ts.start_t, ts.end_t
    FROM date_range dr
    CROSS JOIN time_slots ts
  )
  SELECT
    s.slot_d,
    s.start_t,
    s.end_t,
    COALESCE(b.id IS NOT NULL, FALSE) AS is_booked,
    COALESCE(bt.id IS NOT NULL, FALSE) AS is_blocked,
    b.id AS booking_id,
    b.status AS booking_status,
    b.payment_status AS booking_payment_status
  FROM all_slots s
  LEFT JOIN public.bookings b
    ON b.date = s.slot_d
    AND b.start_time = s.start_t
    AND b.status IN ('approved', 'pending')
  LEFT JOIN public.blocked_times bt
    ON bt.date = s.slot_d
    AND bt.start_time <= s.start_t
    AND bt.end_time > s.start_t
  ORDER BY s.slot_d, s.start_t;
END;
$$;

-- Function to expire unpaid bookings past their payment deadline
CREATE OR REPLACE FUNCTION public.expire_unpaid_bookings()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.bookings
  SET status = 'expired',
      updated_at = now()
  WHERE status = 'approved'
    AND payment_status = 'unpaid'
    AND payment_deadline < now();
END;
$$;
