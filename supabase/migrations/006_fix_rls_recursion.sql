-- Migration 6: Fix infinite recursion in RLS policies
-- The admin check in bookings/blocked_times policies queries profiles,
-- which has its own admin-check policy that queries profiles again = infinite loop.
--
-- Fix: Create a SECURITY DEFINER function that bypasses RLS to check admin role.

-- Step 1: Create the helper function
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Step 2: Drop ALL existing policies that cause recursion

-- Profiles policies
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;

-- Bookings policies
DROP POLICY IF EXISTS "Users can read own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admins can read all bookings" ON public.bookings;
DROP POLICY IF EXISTS "Users can create pending bookings" ON public.bookings;
DROP POLICY IF EXISTS "Users can cancel own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admins can update bookings" ON public.bookings;

-- Blocked times policies
DROP POLICY IF EXISTS "Authenticated users can read blocked_times" ON public.blocked_times;
DROP POLICY IF EXISTS "Admins can create blocked_times" ON public.blocked_times;
DROP POLICY IF EXISTS "Admins can delete blocked_times" ON public.blocked_times;

-- Step 3: Recreate all policies using the helper function

-- PROFILES
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Admins can read all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin());

-- BOOKINGS
CREATE POLICY "Users can read own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can read all bookings"
  ON public.bookings FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Users can create pending bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'pending'
    AND payment_status = 'unpaid'
  );

CREATE POLICY "Users can cancel own bookings"
  ON public.bookings FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (status = 'cancelled');

CREATE POLICY "Admins can update bookings"
  ON public.bookings FOR UPDATE
  USING (public.is_admin());

-- BLOCKED TIMES
CREATE POLICY "Authenticated users can read blocked_times"
  ON public.blocked_times FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can create blocked_times"
  ON public.blocked_times FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete blocked_times"
  ON public.blocked_times FOR DELETE
  USING (public.is_admin());
