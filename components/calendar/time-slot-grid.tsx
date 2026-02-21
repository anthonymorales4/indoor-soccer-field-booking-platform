'use client';

import { TIME_SLOTS } from '@/lib/utils/date';
import { TimeSlot } from './time-slot';

interface SlotData {
  is_booked: boolean;
  is_blocked: boolean;
  booking_status: string | null;
}

interface TimeSlotGridProps {
  slots: Record<string, SlotData>;
  onSlotClick: (startTime: string, endTime: string) => void;
}

function getSlotStatus(slot: SlotData | undefined): 'available' | 'pending' | 'booked' | 'blocked' {
  if (!slot) return 'available';
  if (slot.is_blocked) return 'blocked';
  if (slot.is_booked) {
    if (slot.booking_status === 'pending') return 'pending';
    return 'booked';
  }
  return 'available';
}

export function TimeSlotGrid({ slots, onSlotClick }: TimeSlotGridProps) {
  return (
    <div className="space-y-2">
      {TIME_SLOTS.map((timeSlot) => {
        const slotData = slots[timeSlot.start];
        const status = getSlotStatus(slotData);

        return (
          <TimeSlot
            key={timeSlot.start}
            startTime={timeSlot.start}
            endTime={timeSlot.end}
            label={`${timeSlot.label} - ${TIME_SLOTS.find(s => s.start === timeSlot.end)?.label || '11:00 PM'}`}
            status={status}
            onClick={() => onSlotClick(timeSlot.start, timeSlot.end)}
          />
        );
      })}
    </div>
  );
}
