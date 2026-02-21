import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdminApi } from '@/lib/utils/admin';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = await createClient();
    const { error: authError } = await requireAdminApi(supabase);
    if (authError) return authError;

    const adminClient = createAdminClient();

    // Fetch pending bookings
    const { data: bookings, error } = await adminClient
      .from('bookings')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
    }

    if (!bookings || bookings.length === 0) {
      return NextResponse.json({ bookings: [] });
    }

    // Fetch emails for unique user IDs using service role
    const userIds = [...new Set(bookings.map(b => b.user_id))];
    const emailMap: Record<string, string> = {};

    for (const userId of userIds) {
      const { data } = await adminClient.auth.admin.getUserById(userId);
      if (data?.user?.email) {
        emailMap[userId] = data.user.email;
      }
    }

    const bookingsWithEmail = bookings.map(b => ({
      ...b,
      user_email: emailMap[b.user_id] || 'Unknown',
    }));

    return NextResponse.json({ bookings: bookingsWithEmail });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
