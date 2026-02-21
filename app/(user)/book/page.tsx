import { AvailabilityCalendar } from '@/components/calendar/availability-calendar';

export default function BookPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Book a Field</h1>
        <p className="text-muted-foreground">
          Select a date and time slot to request a booking.
        </p>
      </div>
      <AvailabilityCalendar />
    </div>
  );
}
