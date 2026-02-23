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
import { useTranslations } from 'next-intl';

export default function DashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const searchParams = useSearchParams();
  const t = useTranslations('Dashboard');

  const fetchBookings = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    if (error) {
      toast.error(t('loadError'));
      setLoading(false);
      return;
    }

    setBookings((data || []) as Booking[]);
    setLoading(false);
  }, [t]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    const payment = searchParams.get('payment');
    if (payment === 'success') {
      toast.success(t('paymentSuccess'));
    } else if (payment === 'cancelled') {
      toast.info(t('paymentCancelled'));
    }
  }, [searchParams, t]);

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
        toast.error(data.error || t('checkoutError'));
        setActionLoading(false);
        return;
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      toast.error(t('loadError'));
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
      toast.error(data.error || t('cancelError'));
    } else {
      toast.success(t('cancelSuccess'));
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
        <h1 className="text-2xl font-bold">{t('heading')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">
            {t('tabConfirmed')}
            {activeBookings.length > 0 && (
              <Badge variant="secondary" className="ml-1.5">{activeBookings.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="pending">
            {t('tabPending')}
            {pendingBookings.length > 0 && (
              <Badge variant="secondary" className="ml-1.5">{pendingBookings.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="payment">
            {t('tabAwaitingPayment')}
            {awaitingPayment.length > 0 && (
              <Badge variant="secondary" className="ml-1.5">{awaitingPayment.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="past">{t('tabPast')}</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4">
          {renderBookingList(activeBookings, t('emptyConfirmed'))}
        </TabsContent>
        <TabsContent value="pending" className="mt-4">
          {renderBookingList(pendingBookings, t('emptyPending'))}
        </TabsContent>
        <TabsContent value="payment" className="mt-4">
          {renderBookingList(awaitingPayment, t('emptyAwaitingPayment'))}
        </TabsContent>
        <TabsContent value="past" className="mt-4">
          {renderBookingList(pastBookings, t('emptyPast'))}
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
