'use client';

import { useState, useEffect, useCallback } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TimeSlotGrid } from './time-slot-grid';
import { BookingModal } from '@/components/booking-modal';
import { getBookingWindow, toDateString, formatDate, getTimezoneAbbreviation } from '@/lib/utils/date';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

interface SlotData {
  is_booked: boolean;
  is_blocked: boolean;
  booking_id: string | null;
  booking_status: string | null;
  booking_payment_status: string | null;
}

export function AvailabilityCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [slots, setSlots] = useState<Record<string, SlotData>>({});
  const [loading, setLoading] = useState(false);
  const [bookingSlot, setBookingSlot] = useState<{ date: string; startTime: string; endTime: string } | null>(null);
  const t = useTranslations('Calendar');

  // On-demand expiration check (fallback when pg_cron is not available)
  useEffect(() => {
    fetch('/api/bookings/expire', { method: 'POST' }).catch(() => {});
  }, []);

  const { start, end } = getBookingWindow();

  const fetchSlots = useCallback(async (date: Date) => {
    setLoading(true);
    const supabase = createClient();
    const dateStr = toDateString(date);

    const { data, error } = await supabase.rpc('get_available_slots', {
      p_start_date: dateStr,
      p_end_date: dateStr,
    });

    if (error) {
      toast.error(t('loadError'));
      setLoading(false);
      return;
    }

    const slotMap: Record<string, SlotData> = {};
    if (data) {
      for (const row of data) {
        const key = row.slot_start_time.substring(0, 5);
        slotMap[key] = {
          is_booked: row.is_booked,
          is_blocked: row.is_blocked,
          booking_id: row.booking_id,
          booking_status: row.booking_status,
          booking_payment_status: row.booking_payment_status,
        };
      }
    }

    setSlots(slotMap);
    setLoading(false);
  }, [t]);

  useEffect(() => {
    if (selectedDate) {
      fetchSlots(selectedDate);
    }
  }, [selectedDate, fetchSlots]);

  function handleSlotClick(startTime: string, endTime: string) {
    if (!selectedDate) return;
    setBookingSlot({
      date: toDateString(selectedDate),
      startTime,
      endTime,
    });
  }

  function handleBookingSuccess() {
    setBookingSlot(null);
    if (selectedDate) {
      fetchSlots(selectedDate);
    }
    toast.success(t('bookingSuccess'));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t('selectDate')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={(date) => {
                const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
                return day < start || day > end;
              }}
            />
          </CardContent>
        </Card>
        <div className="flex flex-wrap gap-2 px-1">
          <Badge variant="outline" className="border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200">{t('available')}</Badge>
          <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200">{t('pending')}</Badge>
          <Badge variant="outline" className="border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">{t('booked')}</Badge>
          <Badge variant="outline" className="border-zinc-200 bg-zinc-100 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">{t('blocked')}</Badge>
        </div>
        <p className="px-1 text-xs text-muted-foreground">
          {t('timezoneNotice', { timezone: getTimezoneAbbreviation() })}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {selectedDate ? formatDate(selectedDate) : t('selectDateTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!selectedDate && (
            <p className="py-8 text-center text-muted-foreground">
              {t('selectDateDesc')}
            </p>
          )}
          {selectedDate && loading && (
            <div className="space-y-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-md bg-muted" />
              ))}
            </div>
          )}
          {selectedDate && !loading && (
            <TimeSlotGrid slots={slots} onSlotClick={handleSlotClick} />
          )}
        </CardContent>
      </Card>

      {bookingSlot && (
        <BookingModal
          open={!!bookingSlot}
          onClose={() => setBookingSlot(null)}
          onSuccess={handleBookingSuccess}
          date={bookingSlot.date}
          startTime={bookingSlot.startTime}
          endTime={bookingSlot.endTime}
        />
      )}
    </div>
  );
}
