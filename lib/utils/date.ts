import { addDays, format, parse, isAfter, isBefore, startOfDay } from 'date-fns';
import { toZonedTime, formatInTimeZone } from 'date-fns-tz';

export function getFacilityTimezone(): string {
  return process.env.NEXT_PUBLIC_FACILITY_TIMEZONE || 'America/New_York';
}

export function getTimezoneAbbreviation(): string {
  const tz = getFacilityTimezone();
  const now = new Date();
  return formatInTimeZone(now, tz, 'zzz');
}

export function getBookingWindow(): { start: Date; end: Date } {
  const tz = getFacilityTimezone();
  const now = toZonedTime(new Date(), tz);
  const start = addDays(startOfDay(now), 1);
  const end = addDays(startOfDay(now), 60);
  return { start, end };
}

export function isWithinBookingWindow(date: Date): boolean {
  const { start, end } = getBookingWindow();
  const day = startOfDay(date);
  return (isAfter(day, start) || day.getTime() === start.getTime()) &&
         (isBefore(day, end) || day.getTime() === end.getTime());
}

export const TIME_SLOTS = [
  { start: '08:00', end: '09:00', label: '8:00 AM' },
  { start: '09:00', end: '10:00', label: '9:00 AM' },
  { start: '10:00', end: '11:00', label: '10:00 AM' },
  { start: '11:00', end: '12:00', label: '11:00 AM' },
  { start: '12:00', end: '13:00', label: '12:00 PM' },
  { start: '13:00', end: '14:00', label: '1:00 PM' },
  { start: '14:00', end: '15:00', label: '2:00 PM' },
  { start: '15:00', end: '16:00', label: '3:00 PM' },
  { start: '16:00', end: '17:00', label: '4:00 PM' },
  { start: '17:00', end: '18:00', label: '5:00 PM' },
  { start: '18:00', end: '19:00', label: '6:00 PM' },
  { start: '19:00', end: '20:00', label: '7:00 PM' },
  { start: '20:00', end: '21:00', label: '8:00 PM' },
  { start: '21:00', end: '22:00', label: '9:00 PM' },
  { start: '22:00', end: '23:00', label: '10:00 PM' },
];

export function formatTime(time: string): string {
  const parsed = parse(time.substring(0, 5), 'HH:mm', new Date());
  return format(parsed, 'h:mm a');
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date + 'T00:00:00') : date;
  return format(d, 'EEEE, MMMM d, yyyy');
}

export function formatDateShort(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date + 'T00:00:00') : date;
  return format(d, 'MMM d, yyyy');
}

export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function isPaymentExpired(paymentDeadline: string | null): boolean {
  if (!paymentDeadline) return false;
  return new Date(paymentDeadline) < new Date();
}

export function getPaymentTimeRemaining(paymentDeadline: string): string {
  const deadline = new Date(paymentDeadline);
  const now = new Date();
  const diff = deadline.getTime() - now.getTime();

  if (diff <= 0) return 'Expired';

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 0) return `${hours}h ${minutes}m remaining`;
  return `${minutes}m remaining`;
}
