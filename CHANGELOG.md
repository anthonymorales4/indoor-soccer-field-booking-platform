# Changelog

## [2] i18n: English / Spanish Language Toggle
**Commit:** Add EN ↔ ES language toggle with next-intl and cookie-based locale persistence

### What was added
- **`next-intl` v4** installed for internationalization
- **`messages/en.json`** — ~150 English strings organized into 16 namespaces: `Common`, `Home`, `Auth`, `Book`, `Dashboard`, `BookingCard`, `BookingModal`, `CancelModal`, `Calendar`, `NavBar`, `AdminLayout`, `AdminDashboard`, `AdminRequests`, `AdminCalendar`, `AdminBlocked`, `AdminPayments`, `Errors`
- **`messages/es.json`** — Full Spanish translations for all namespaces
- **`i18n/routing.ts`** — Declares supported locales (`en`, `es`), default locale (`en`), and `localePrefix: 'never'` (no URL changes)
- **`i18n/request.ts`** — Server-side locale resolver; reads the `NEXT_LOCALE` cookie via `next/headers` and imports the matching message file
- **`components/language-toggle.tsx`** — Client component rendered in the nav bar; shows the inactive locale (`ES` / `EN`), sets the `NEXT_LOCALE` cookie on click, and calls `router.refresh()` to re-render all server components in the new language

### How it works
- Default language is **English** on first visit (no cookie set)
- Clicking the toggle in the nav bar writes `NEXT_LOCALE=es` (or `en`) as a one-year cookie and triggers a full server re-render — no page reload, no URL change
- All server components call `getTranslations('Namespace')` (async); all client components call `useTranslations('Namespace')` (hook)
- `app/layout.tsx` wraps the tree with `NextIntlClientProvider` so client components receive messages without a separate fetch

### Files modified
| File | Change |
|------|--------|
| `next.config.mjs` | Wrapped with `createNextIntlPlugin('./i18n/request.ts')` |
| `app/layout.tsx` | Made async; added `NextIntlClientProvider` with `getLocale()` + `getMessages()` |
| `app/page.tsx` | Converted to async server component; all strings translated via `getTranslations` |
| `app/not-found.tsx` | Converted to async server component; strings translated |
| `app/error.tsx` | Client component; strings translated via `useTranslations` |
| `app/(auth)/login/page.tsx` | Strings translated via `useTranslations('Auth')` |
| `app/(auth)/signup/page.tsx` | Strings translated; validation error messages now come from message files |
| `app/(user)/book/page.tsx` | Converted to async server component; heading/subtitle translated |
| `app/(user)/dashboard/page.tsx` | All tab labels, empty states, and toast messages translated |
| `app/(admin)/admin/layout.tsx` | Sidebar nav labels translated via `getTranslations('AdminLayout')` |
| `app/(admin)/admin/dashboard/page.tsx` | Stat card titles, table headers, and empty states translated |
| `app/(admin)/admin/requests/page.tsx` | Heading, empty state, and toast messages translated |
| `app/(admin)/admin/calendar/page.tsx` | Converted to async server component; heading/subtitle translated |
| `app/(admin)/admin/blocked/page.tsx` | Table headers, empty state, and toast messages translated |
| `app/(admin)/admin/payments/page.tsx` | `DeadlineLabel` renders translated time-remaining strings with ICU parameters (`{hours}`, `{mins}`, `{count}`) |
| `components/nav-bar.tsx` | Added `<LanguageToggle />`; all strings translated; moved `createClient()` inside `handleLogout` |
| `components/booking-modal.tsx` | All dialog strings translated |
| `components/booking-card/booking-card.tsx` | Status and payment badge labels + action button text translated |
| `components/cancel-booking-modal.tsx` | Dialog strings translated |
| `components/blocked-time-form.tsx` | All form labels, placeholders, and toast messages translated |
| `components/payment-deadline.tsx` | Refactored to compute `{ hours, mins }` inline; uses `t('hoursRemaining', { hours, mins })` for translated countdown |
| `components/calendar/availability-calendar.tsx` | Legend badges, timezone notice, empty state, and toast messages translated |

---

## [1] Initial Commit — Indoor Soccer Field Booking Platform
**Commit:** Initial commit — indoor soccer field booking platform

### What was built
A full-stack MVP SaaS platform for managing indoor soccer field rentals. Users browse availability and request bookings; admins approve requests, manage schedules, and track payments.

### Tech stack
- **Framework:** Next.js 16 (App Router, TypeScript)
- **UI:** Tailwind CSS v4, shadcn/ui (New York style), Lucide icons, Sonner toasts
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, Auth)
- **Payments:** Stripe Checkout + Webhooks
- **Date/time:** date-fns, date-fns-tz

### Database schema
- **`profiles`** — auto-created on signup via trigger; stores `role` (`user` | `admin`)
- **`bookings`** — full booking lifecycle (`pending` → `approved` → `paid` / `denied` / `cancelled` / `expired`); partial unique index on `(date, start_time) WHERE status = 'approved'` prevents double-booking
- **`blocked_times`** — admin-managed time blocks; creating one auto-denies conflicting pending requests
- **`get_available_slots()`** — Postgres function returning hourly slot availability for a date range
- **`expire_unpaid_bookings()`** — pg_cron job (every 5 min) expires approved-but-unpaid bookings past their 24-hour deadline

### User features
- **Landing page** — Feature overview with Sign In / Get Started CTAs
- **Auth** — Email/password sign up (confirmation email) and sign in; Supabase session cookies; protected routes via middleware
- **Availability calendar** — shadcn Calendar date picker (1–60 day window); hourly slots 8 AM–11 PM color-coded by status (green=available, blue=pending, red=booked, gray=blocked)
- **Booking creation** — Click an available slot → confirmation modal → pending booking created via API
- **User dashboard** — Tabbed view: Confirmed, Pending, Awaiting Payment, Past; live payment countdown; Pay Now button; Cancel with refund warning for paid bookings

### Admin features
- **Requests queue** — Table of pending bookings; Approve (sets 24-hour payment deadline) or Deny
- **Master calendar** — Weekly time-grid showing all bookings and blocks color-coded by status
- **Blocked times** — Date/time form to create blocks; auto-denies conflicting pending requests; cannot block over approved bookings
- **Payments tracker** — Lists approved-but-unpaid bookings with live deadline urgency badges
- **Dashboard** — Stat cards: pending count, upcoming bookings (7 days), monthly revenue, popular time slots; frequent customers table

### Payment flow
1. Admin approves booking → 24-hour payment window set
2. User clicks Pay Now → Stripe Checkout session created
3. User completes payment with test card → Stripe webhook fires
4. Webhook verifies signature, updates `payment_status = 'paid'` via service-role client
5. pg_cron expires bookings that miss the payment window

### Key files
| Path | Purpose |
|------|---------|
| `middleware.ts` | Refreshes Supabase session; protects `/dashboard`, `/book` (auth required), `/admin/*` (admin role required) |
| `lib/supabase/client.ts` | Browser Supabase client |
| `lib/supabase/server.ts` | Server Supabase client (cookie-based) |
| `lib/supabase/admin.ts` | Service-role client (bypasses RLS) |
| `lib/stripe.ts` | Lazy Stripe initialization; `BOOKING_PRICE` constant |
| `lib/utils/date.ts` | Booking window helpers, slot generation, timezone formatting |
| `lib/utils/auth.ts` | `getCurrentUser()`, `requireAuth()`, `requireAdmin()` |
| `lib/utils/analytics.ts` | Admin stats queries |
| `app/api/stripe/webhook/route.ts` | Raw-body Stripe signature verification + payment confirmation |
| `supabase/migrations/` | 6 SQL migration files for schema, RLS, functions, and pg_cron |
