-- Migration 5 (OPTIONAL): pg_cron for automatic payment expiration
--
-- PREREQUISITE: Enable pg_cron extension first:
--   Supabase Dashboard > Database > Extensions > search "pg_cron" > Enable
--
-- If pg_cron is not available on your plan, skip this migration entirely.
-- The app will fall back to on-demand expiration checks instead.

SELECT cron.schedule(
  'expire-unpaid-bookings',
  '*/5 * * * *',
  $$SELECT public.expire_unpaid_bookings()$$
);
