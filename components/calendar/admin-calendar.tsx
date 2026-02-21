'use client';

import { useState, useEffect, useCallback } from 'react';
import { addDays, startOfWeek, format } from 'date-fns';
import { createClient } from '@/lib/supabase/client';
import { TIME_SLOTS, formatTime, toDateString } from '@/lib/utils/date';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface SlotInfo {
  is_booked: boolean;
  is_blocked: boolean;
  booking_id: string | null;
  booking_status: string | null;
  booking_payment_status: string | null;
}

function getSlotColor(slot: SlotInfo | undefined): string {
  if (!slot) return '';
  if (slot.is_blocked) return 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300';
  if (!slot.is_booked) return '';
  if (slot.booking_status === 'approved' && slot.booking_payment_status === 'paid')
    return 'bg-green-200 dark:bg-green-900 text-green-800 dark:text-green-200';
  if (slot.booking_status === 'approved' && slot.booking_payment_status === 'unpaid')
    return 'bg-yellow-200 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
  if (slot.booking_status === 'pending')
    return 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200';
  return '';
}

function getSlotLabel(slot: SlotInfo | undefined): string {
  if (!slot) return '';
  if (slot.is_blocked) return 'Blocked';
  if (!slot.is_booked) return '';
  if (slot.booking_status === 'approved' && slot.booking_payment_status === 'paid') return 'Paid';
  if (slot.booking_status === 'approved') return 'Unpaid';
  if (slot.booking_status === 'pending') return 'Pending';
  return '';
}

export function AdminCalendar() {
  const [weekStart, setWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [slotData, setSlotData] = useState<Record<string, SlotInfo>>({});
  const [loading, setLoading] = useState(true);

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const fetchWeekData = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const startDate = toDateString(weekStart);
    const endDate = toDateString(addDays(weekStart, 6));

    const { data, error } = await supabase.rpc('get_available_slots', {
      p_start_date: startDate,
      p_end_date: endDate,
    });

    if (error) {
      toast.error('Failed to load calendar data');
      setLoading(false);
      return;
    }

    const map: Record<string, SlotInfo> = {};
    if (data) {
      for (const row of data) {
        const key = `${row.slot_date}_${row.slot_start_time.substring(0, 5)}`;
        map[key] = {
          is_booked: row.is_booked,
          is_blocked: row.is_blocked,
          booking_id: row.booking_id,
          booking_status: row.booking_status,
          booking_payment_status: row.booking_payment_status,
        };
      }
    }

    setSlotData(map);
    setLoading(false);
  }, [weekStart]);

  useEffect(() => {
    fetchWeekData();
  }, [fetchWeekData]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="icon" onClick={() => setWeekStart(addDays(weekStart, -7))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="font-medium">
          {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
        </span>
        <Button variant="outline" size="icon" onClick={() => setWeekStart(addDays(weekStart, 7))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge className="bg-green-200 text-green-800 dark:bg-green-900 dark:text-green-200">Paid</Badge>
        <Badge className="bg-yellow-200 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">Unpaid</Badge>
        <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200">Pending</Badge>
        <Badge className="bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">Blocked</Badge>
      </div>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          {loading ? (
            <div className="flex h-96 items-center justify-center">
              <div className="text-muted-foreground">Loading...</div>
            </div>
          ) : (
            <table className="w-full min-w-[700px] border-collapse text-xs">
              <thead>
                <tr>
                  <th className="border-b p-2 text-left font-medium text-muted-foreground">Time</th>
                  {weekDays.map((day) => (
                    <th key={day.toISOString()} className="border-b p-2 text-center font-medium">
                      <div>{format(day, 'EEE')}</div>
                      <div className="text-muted-foreground">{format(day, 'M/d')}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TIME_SLOTS.map((timeSlot) => (
                  <tr key={timeSlot.start}>
                    <td className="border-b p-2 text-muted-foreground whitespace-nowrap">
                      {timeSlot.label}
                    </td>
                    {weekDays.map((day) => {
                      const key = `${toDateString(day)}_${timeSlot.start}`;
                      const slot = slotData[key];
                      const color = getSlotColor(slot);
                      const label = getSlotLabel(slot);

                      return (
                        <td key={key} className="border-b p-1">
                          {label ? (
                            <Popover>
                              <PopoverTrigger asChild>
                                <button
                                  className={cn(
                                    'w-full rounded px-1 py-1.5 text-center text-[10px] font-medium',
                                    color
                                  )}
                                >
                                  {label}
                                </button>
                              </PopoverTrigger>
                              <PopoverContent className="w-48 text-sm">
                                <div className="space-y-1">
                                  <p className="font-medium">{format(day, 'MMM d, yyyy')}</p>
                                  <p>{formatTime(timeSlot.start)} - {formatTime(timeSlot.end)}</p>
                                  <p className="text-muted-foreground">
                                    Status: {slot?.is_blocked ? 'Blocked' : slot?.booking_status || 'N/A'}
                                  </p>
                                  {slot?.booking_payment_status && (
                                    <p className="text-muted-foreground">
                                      Payment: {slot.booking_payment_status}
                                    </p>
                                  )}
                                </div>
                              </PopoverContent>
                            </Popover>
                          ) : (
                            <div className="h-7" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
