'use client';

import { useState, useEffect, useCallback } from 'react';
import { BookingCard } from '@/components/booking-card/booking-card';
import { Booking } from '@/types';
import { toast } from 'sonner';

export default function AdminRequestsPage() {
  const [bookings, setBookings] = useState<(Booking & { user_email?: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchPendingBookings = useCallback(async () => {
    const res = await fetch('/api/admin/pending-bookings');
    const data = await res.json();

    if (!res.ok) {
      toast.error('Failed to load pending requests');
      setLoading(false);
      return;
    }

    setBookings(data.bookings);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchPendingBookings();
  }, [fetchPendingBookings]);

  async function handleApprove(id: string) {
    setActionLoading(true);
    const res = await fetch('/api/bookings/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_id: id }),
    });

    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || 'Failed to approve');
    } else {
      toast.success('Booking approved');
      fetchPendingBookings();
    }
    setActionLoading(false);
  }

  async function handleDeny(id: string) {
    setActionLoading(true);
    const res = await fetch('/api/bookings/deny', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_id: id }),
    });

    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || 'Failed to deny');
    } else {
      toast.success('Booking denied');
      fetchPendingBookings();
    }
    setActionLoading(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pending Requests</h1>
        <p className="text-muted-foreground">
          Review and manage booking requests.
        </p>
      </div>

      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      )}

      {!loading && bookings.length === 0 && (
        <div className="rounded-lg border bg-white p-8 text-center dark:bg-zinc-900">
          <p className="text-muted-foreground">No pending requests.</p>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              showUser
              onApprove={handleApprove}
              onDeny={handleDeny}
              loading={actionLoading}
            />
          ))}
        </div>
      )}
    </div>
  );
}
