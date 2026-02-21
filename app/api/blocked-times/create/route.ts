import { createClient } from '@/lib/supabase/server';
import { requireAdminApi } from '@/lib/utils/admin';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { error: authError } = await requireAdminApi(supabase);
    if (authError) return authError;

    const { date, start_time, end_time, reason } = await request.json();

    if (!date || !start_time || !end_time) {
      return NextResponse.json({ error: 'date, start_time, and end_time are required' }, { status: 400 });
    }

    // Check for conflicting approved bookings
    const { data: conflicts } = await supabase
      .from('bookings')
      .select('id, start_time, end_time')
      .eq('date', date)
      .eq('status', 'approved')
      .gte('start_time', start_time)
      .lt('start_time', end_time);

    if (conflicts && conflicts.length > 0) {
      return NextResponse.json(
        { error: `Cannot block — ${conflicts.length} approved booking(s) exist for this time range` },
        { status: 409 }
      );
    }

    // Create blocked time
    const { data: blocked, error: insertError } = await supabase
      .from('blocked_times')
      .insert({ date, start_time, end_time, reason: reason || '' })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: 'Failed to create blocked time' }, { status: 500 });
    }

    // Auto-deny conflicting pending bookings
    const { count } = await supabase
      .from('bookings')
      .update({ status: 'denied' })
      .eq('date', date)
      .eq('status', 'pending')
      .gte('start_time', start_time)
      .lt('start_time', end_time);

    return NextResponse.json({
      blocked_time: blocked,
      auto_denied_count: count || 0,
    }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
