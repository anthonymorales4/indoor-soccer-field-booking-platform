import { createAdminClient } from '@/lib/supabase/admin';
import { BOOKING_PRICE } from '@/lib/stripe';
import { formatTime } from './date';

export async function getAdminStats() {
  const supabase = createAdminClient();

  // Pending requests count
  const { count: pendingCount } = await supabase
    .from('bookings')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending');

  // Upcoming confirmed bookings (next 7 days)
  const now = new Date();
  const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const todayStr = now.toISOString().split('T')[0];
  const weekStr = weekLater.toISOString().split('T')[0];

  const { count: upcomingCount } = await supabase
    .from('bookings')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'approved')
    .eq('payment_status', 'paid')
    .gte('date', todayStr)
    .lte('date', weekStr);

  // Revenue this month (paid bookings count * BOOKING_PRICE)
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const { count: paidThisMonth } = await supabase
    .from('bookings')
    .select('*', { count: 'exact', head: true })
    .eq('payment_status', 'paid')
    .gte('date', monthStart);

  const revenue = (paidThisMonth || 0) * BOOKING_PRICE;

  // Popular time slots (top 5)
  const { data: allBookings } = await supabase
    .from('bookings')
    .select('start_time')
    .in('status', ['approved', 'pending']);

  const timeCount: Record<string, number> = {};
  if (allBookings) {
    for (const b of allBookings) {
      const t = b.start_time.substring(0, 5);
      timeCount[t] = (timeCount[t] || 0) + 1;
    }
  }

  const popularSlots = Object.entries(timeCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([time, count]) => ({ time: formatTime(time), count }));

  // Frequent customers (top 5)
  const { data: userBookings } = await supabase
    .from('bookings')
    .select('user_id')
    .in('status', ['approved', 'pending']);

  const userCount: Record<string, number> = {};
  if (userBookings) {
    for (const b of userBookings) {
      userCount[b.user_id] = (userCount[b.user_id] || 0) + 1;
    }
  }

  const topUserIds = Object.entries(userCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  // Get emails for top users
  const frequentCustomers: { email: string; count: number }[] = [];
  for (const [userId, count] of topUserIds) {
    const { data: userData } = await supabase.auth.admin.getUserById(userId);
    frequentCustomers.push({
      email: userData?.user?.email || 'Unknown',
      count,
    });
  }

  return {
    pendingCount: pendingCount || 0,
    upcomingCount: upcomingCount || 0,
    revenue,
    popularSlots,
    frequentCustomers,
  };
}
