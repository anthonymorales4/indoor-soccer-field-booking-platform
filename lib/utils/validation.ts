import { isWithinBookingWindow, TIME_SLOTS } from './date';

export function validateBookingDate(dateStr: string): { valid: boolean; error?: string } {
  const date = new Date(dateStr + 'T00:00:00');

  if (isNaN(date.getTime())) {
    return { valid: false, error: 'Invalid date' };
  }

  if (!isWithinBookingWindow(date)) {
    return { valid: false, error: 'Date must be between 1 and 60 days from today' };
  }

  return { valid: true };
}

export function validateTimeSlot(startTime: string): { valid: boolean; error?: string } {
  const slot = TIME_SLOTS.find(s => s.start === startTime.substring(0, 5));

  if (!slot) {
    return { valid: false, error: 'Invalid time slot' };
  }

  return { valid: true };
}

export function validateBookingRequest(data: {
  date?: string;
  start_time?: string;
}): { valid: boolean; error?: string } {
  if (!data.date) {
    return { valid: false, error: 'Date is required' };
  }

  if (!data.start_time) {
    return { valid: false, error: 'Start time is required' };
  }

  const dateCheck = validateBookingDate(data.date);
  if (!dateCheck.valid) return dateCheck;

  const timeCheck = validateTimeSlot(data.start_time);
  if (!timeCheck.valid) return timeCheck;

  return { valid: true };
}
