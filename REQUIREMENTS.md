Indoor Soccer Field Booking Platform - Requirements Document

## Project Overview

A SaaS platform for managing indoor soccer field rentals. Allows users to view availability and request bookings, while admins approve requests, manage schedules, and track payments.

### Tech Stack:

- Next.js 14 (App Router)
- Supabase (Auth, Database, RLS)
- Stripe (Payments)
- TypeScript

---

## Core Principles

- For Users: Simplicity and timeliness
- For Admin: Organization and visibility
- Start Small: MVP first, iterate based on feedback

---

## MVP Features

### User Features

1. Authentication

- Sign up / Login with email
- Role-based access (user vs admin)

2. Real-Time Availability Calendar

- Visual calendar showing available/booked slots
- 1-hour time blocks
- Only show slots within booking window (1-60 days from today)

3. Booking Request Flow

- Click available slot → opens booking modal
- Submit request → status: "pending"
- Immediate confirmation message

4. User Dashboard

- View all bookings: pending, approved, paid, cancelled, expired
- Cancel approved bookings (before payment or after)
- See payment deadline for approved bookings (24-hour window)
- Pay via Stripe checkout link

### Admin Features

1. Pending Requests Queue

- List of all pending booking requests
- One-click approve/deny
- When approved: booking gets 24-hour payment deadline

2. Master Calendar View

- See all bookings (color-coded by status)
  - Green: approved & paid
  - Yellow: approved & unpaid
  - Gray: blocked times
- Click bookings to see details

3. Block-Out Management

- Create blocked times for maintenance/private events
- Specify date, time range, and reason
- Auto-deny any pending requests that conflict
- Prevent blocking times with existing approved bookings (show warning)

4. Payment Tracking

- See which bookings are paid/unpaid
- View unpaid bookings approaching payment deadline

5. Basic Analytics Dashboard

- Pending requests count
- Upcoming bookings count
- Revenue this month
- Popular time slots
- Frequent customers

---

## Database Schema

Tables

bookings

- id (uuid, primary key)
- user_id (uuid, foreign key to auth.users)
- date (date)
- start_time (time)
- end_time (time, always start_time + 1 hour)
- status (text: 'pending' | 'approved' | 'denied' | 'cancelled' | 'expired')
- payment_status (text: 'unpaid' | 'paid')
- stripe_payment_intent_id (text, nullable)
- approved_at (timestamp, nullable)
- payment_deadline (timestamp, nullable, calculated as approved_at + 24 hours)
- created_at (timestamp)
- updated_at (timestamp)

-- Constraints:
-- Unique constraint on (date, start_time) WHERE status = 'approved'
-- This prevents double-booking

blocked_times

- id (uuid, primary key)
- date (date)
- start_time (time)
- end_time (time)
- reason (text)
- created_at (timestamp)

users (handled by Supabase Auth, but add custom fields)

- role (text: 'user' | 'admin', default 'user')

Supabase's auth.users can't be directly extended. You'll need a profiles table (common Supabase pattern) with a trigger to auto-create rows on signup.

## Row Level Security (RLS) Policies

- Users can read their own bookings
- Users can create bookings (status must be 'pending')
- Users can update their own bookings (only to cancel)
- Admins can read all bookings
- Admins can update booking status and payment_status
- Admins can create/read/delete blocked_times

---

## Key Business Rules

### Booking Window

- Users can only book 1-60 days in advance
- Enforce both client-side (disable dates in UI) and server-side (validate in API)

### Double-Booking Prevention

- Database constraint ensures no two approved bookings for same date/time
- Check availability before allowing booking request

### Payment Deadline

- When admin approves booking: set `approved_at` and `payment_deadline` (approved_at + 24 hours)
- Auto-expire bookings: Change status to 'expired' if payment_deadline passes without payment
- Implementation: Supabase cron job (via pg_cron)

### Cancellation

- Users can cancel their own bookings anytime (even after payment)
- Status changes to 'cancelled', slot reopens for new bookings
- No refund logic in MVP (can be added later)

### Blocked Times

- Admin can block dates/times for maintenance/private events
- Cannot block times that have approved bookings (show warning)
- Auto-deny pending requests that conflict with newly blocked times

---

## User Flows

### User Books a Field

1. User logs in
2. Views calendar showing availability (within 1-60 day window)
3. Clicks available slot → booking modal opens with pre-filled date/time
4. Confirms → booking created with status 'pending'
5. Sees message: "Request submitted! You'll be notified when approved"
6. Waits for admin approval

### Admin Approves Booking

1. Admin logs in
2. Sees notification badge on dashboard (X pending requests)
3. Opens pending requests queue
4. Reviews request details
5. Clicks "Approve" → booking status: 'approved', approved_at: now, payment_deadline: now + 24h
6. System shows Stripe payment link (or auto-emails user)

### User Pays

1. User sees approved booking in dashboard with payment link
2. Clicks link → redirected to Stripe checkout
3. Completes payment
4. Stripe webhook updates booking: payment_status: 'paid'
5. Booking confirmed

### Payment Expires

1. 24 hours pass without payment
2. System checks bookings with payment_deadline < now and payment_status = 'unpaid'
3. Changes status to 'expired'
4. Slot reopens for new bookings

### User Cancels

1. User opens "My Bookings" dashboard
2. Clicks "Cancel" on approved booking
3. Confirms cancellation
4. Status changes to 'cancelled', slot reopens

### Admin Blocks Time

1. Admin opens "Blocked Times" page
2. Selects date, time range, enters reason
3. System checks for conflicting approved bookings
   - If exists: shows warning, prevents blocking
   - If no conflict: creates blocked time
4. Auto-denies any pending requests for that time

---

## File Structure

/app
/(auth)
/login/page.tsx
/signup/page.tsx
/(user)
/dashboard/page.tsx # User's bookings
/book/page.tsx # Calendar + booking
/(admin)
/admin/dashboard/page.tsx # Admin overview
/admin/requests/page.tsx # Pending requests
/admin/calendar/page.tsx # Master calendar
/admin/blocked/page.tsx # Manage blocked times
/api
/bookings
/create/route.ts
/cancel/route.ts
/approve/route.ts
/deny/route.ts
/expire/route.ts # Check and expire overdue
/blocked-times
/create/route.ts
/delete/route.ts
/stripe
/create-checkout/route.ts
/webhook/route.ts # Handle payment success

/lib
/supabase
client.ts # Browser client
server.ts # Server client
/stripe.ts # Stripe helpers
/utils
date.ts # Date/time utilities
validation.ts # Input validation

/components
/calendar # Calendar component
/booking-card # Display booking info
/ui # Reusable UI components

/types
database.types.ts # Supabase generated types
index.ts # Shared types

---

## Development Order

1. Project Setup

Initialize Next.js with TypeScript
Install dependencies (Supabase, Stripe, etc.)
Configure environment variables

2. Supabase Setup

Create database tables with schema above
Set up RLS policies
Configure auth (email/password)
Add 'role' field to users table

3. Basic Auth

Login/signup pages
Auth middleware for protected routes
Admin role checking

4. User Calendar View

Display calendar with 1-hour blocks
Show available/unavailable slots
Enforce 1-60 day booking window

5. Booking Creation

Booking modal/form
API route to create booking (status: 'pending')
Double-booking prevention

6. Admin Requests Queue

List pending bookings
Approve/deny buttons
Set payment deadline on approval

7. Stripe Integration

Create checkout session after approval
Payment webhook to update payment_status
Display payment link to user

8. Payment Expiration

API route to check and expire overdue bookings
Call on calendar load / dashboard load

9. User Dashboard

Display user's bookings by status
Show payment deadline
Cancel button

10. Admin Blocked Times

Form to create blocked times
Check for conflicts with approved bookings
Auto-deny conflicting pending requests

11. Admin Calendar

Visual calendar with all bookings
Color-coded by status
Click to view details

12. Admin Dashboard

Stats: pending count, upcoming bookings, revenue
Basic analytics (popular slots, frequent users)

---

## Environment Variables Needed

### Supabase

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

### Stripe

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

### App Config

NEXT_PUBLIC_APP_URL=http://localhost:3000

---

## Deferred to V2

- Recurring bookings
- Automated email/SMS notifications
- Refund handling
- Advanced analytics (charts, detailed reports)
- Multi-field support
- User profile management beyond basic auth
- Multiple admin support
- Cancellation policies with deadlines
- Dynamic pricing (peak hours)

---

## Testing Checklist

- User can sign up and login
- User sees only available slots within 1-60 day window
- User can request a booking
- Double-booking is prevented (two users can't book same slot)
- Admin sees pending requests
- Admin can approve booking → payment deadline set
- User can pay via Stripe
- Payment updates booking status
- Booking expires after 24 hours without payment
- User can cancel their booking
- dmin can block times
- Blocked times prevent new bookings
- Admin dashboard shows correct stats

---

## Notes for Implementation

- Use Supabase's generated TypeScript types for type safety
- Implement optimistic UI updates where appropriate
- Add loading states for all async operations
- Handle Stripe webhook signature verification properly
- Use server-side validation for all critical operations
- Test payment flow with Stripe test mode before going live
