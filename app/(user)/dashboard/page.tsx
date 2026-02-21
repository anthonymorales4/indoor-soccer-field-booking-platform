'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Booking } from '@/types';
import { BookingCard } from '@/components/booking-card/booking-card';
import { CancelBookingModal } from '@/components/cancel-booking-modal';
import { PaymentDeadline } from '@/components/payment-deadline';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function DashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const searchParams = useSearchParams();

  const fetchBookings = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    if (error) {
      toast.error('Failed to load bookings');
      setLoading(false);
      return;
    }

    setBookings((data || []) as Booking[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    const payment = searchParams.get('payment');
    if (payment === 'success') {
      toast.success('Payment successful! Your booking is confirmed.');
    } else if (payment === 'cancelled') {
      toast.info('Payment was cancelled.');
    }
  }, [searchParams]);

  const activeBookings = bookings.filter(
    b => b.status === 'approved' && b.payment_status === 'paid'
  );
  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const awaitingPayment = bookings.filter(
    b => b.status === 'approved' && b.payment_status === 'unpaid'
  );
  const pastBookings = bookings.filter(
    b => ['denied', 'cancelled', 'expired'].includes(b.status)
  );

  async function handlePay(bookingId: string) {
    setActionLoading(true);
    try {
      const res = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: bookingId }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to create checkout');
        setActionLoading(false);
        return;
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      toast.error('Something went wrong');
      setActionLoading(false);
    }
  }

  function handleCancelClick(bookingId: string) {
    const booking = bookings.find(b => b.id === bookingId);
    if (booking) setCancelTarget(booking);
  }

  async function handleCancelConfirm() {
    if (!cancelTarget) return;
    setActionLoading(true);

    const res = await fetch('/api/bookings/cancel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_id: cancelTarget.id }),
    });

    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || 'Failed to cancel');
    } else {
      toast.success('Booking cancelled');
      fetchBookings();
    }

    setCancelTarget(null);
    setActionLoading(false);
  }

  function renderBookingList(list: Booking[], emptyMsg: string) {
    if (loading) {
      return (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      );
    }

    if (list.length === 0) {
      return (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            {emptyMsg}
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-3">
        {list.map((booking) => (
          <div key={booking.id} className="space-y-1">
            <BookingCard
              booking={booking}
              onCancel={handleCancelClick}
              onPay={handlePay}
              loading={actionLoading}
            />
            {booking.status === 'approved' && booking.payment_status === 'unpaid' && booking.payment_deadline && (
              <div className="pl-4">
                <PaymentDeadline deadline={booking.payment_deadline} />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Bookings</h1>
        <p className="text-muted-foreground">View and manage your field bookings.</p>
      </div>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">
            Confirmed
            {activeBookings.length > 0 && (
              <Badge variant="secondary" className="ml-1.5">{activeBookings.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending
            {pendingBookings.length > 0 && (
              <Badge variant="secondary" className="ml-1.5">{pendingBookings.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="payment">
            Awaiting Payment
            {awaitingPayment.length > 0 && (
              <Badge variant="secondary" className="ml-1.5">{awaitingPayment.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4">
          {renderBookingList(activeBookings, 'No confirmed bookings yet.')}
        </TabsContent>
        <TabsContent value="pending" className="mt-4">
          {renderBookingList(pendingBookings, 'No pending requests.')}
        </TabsContent>
        <TabsContent value="payment" className="mt-4">
          {renderBookingList(awaitingPayment, 'No bookings awaiting payment.')}
        </TabsContent>
        <TabsContent value="past" className="mt-4">
          {renderBookingList(pastBookings, 'No past bookings.')}
        </TabsContent>
      </Tabs>

      {cancelTarget && (
        <CancelBookingModal
          open={!!cancelTarget}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleCancelConfirm}
          isPaid={cancelTarget.payment_status === 'paid'}
          loading={actionLoading}
        />
      )}
    </div>
  );
}
