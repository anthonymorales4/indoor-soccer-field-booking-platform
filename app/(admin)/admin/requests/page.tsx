'use client';

import { useState, useEffect, useCallback } from 'react';
import { BookingCard } from '@/components/booking-card/booking-card';
import { Booking } from '@/types';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

export default function AdminRequestsPage() {
  const [bookings, setBookings] = useState<(Booking & { user_email?: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const t = useTranslations('AdminRequests');

  const fetchPendingBookings = useCallback(async () => {
    const res = await fetch('/api/admin/pending-bookings');
    const data = await res.json();

    if (!res.ok) {
      toast.error(t('loadError'));
      setLoading(false);
      return;
    }

    setBookings(data.bookings);
    setLoading(false);
  }, [t]);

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
      toast.error(data.error || t('approveError'));
    } else {
      toast.success(t('approveSuccess'));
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
      toast.error(data.error || t('denyError'));
    } else {
      toast.success(t('denySuccess'));
      fetchPendingBookings();
    }
    setActionLoading(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('heading')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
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
          <p className="text-muted-foreground">{t('empty')}</p>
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
