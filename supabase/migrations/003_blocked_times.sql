-- Migration 3: Blocked times table with RLS
-- Run this in Supabase SQL Editor after migration 002

-- Create blocked_times table
CREATE TABLE public.blocked_times (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Performance index
CREATE INDEX idx_blocked_times_date ON public.blocked_times (date);

-- Enable RLS
ALTER TABLE public.blocked_times ENABLE ROW LEVEL SECURITY;

-- Everyone authenticated can read blocked_times (needed for availability display)
CREATE POLICY "Authenticated users can read blocked_times"
  ON public.blocked_times FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Only admins can create blocked_times
CREATE POLICY "Admins can create blocked_times"
  ON public.blocked_times FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Only admins can delete blocked_times
CREATE POLICY "Admins can delete blocked_times"
  ON public.blocked_times FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
