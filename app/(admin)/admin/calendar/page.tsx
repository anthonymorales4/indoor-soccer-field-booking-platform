import { AdminCalendar } from '@/components/calendar/admin-calendar';

export default function AdminCalendarPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Master Calendar</h1>
        <p className="text-muted-foreground">
          View all bookings and blocked times at a glance.
        </p>
      </div>
      <AdminCalendar />
    </div>
  );
}
