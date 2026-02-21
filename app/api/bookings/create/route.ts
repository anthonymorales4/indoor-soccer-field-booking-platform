import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { validateBookingRequest } from '@/lib/utils/validation';
import { TIME_SLOTS } from '@/lib/utils/date';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { date, start_time } = body;

    // Validate input
    const validation = validateBookingRequest({ date, start_time });
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Calculate end_time from start_time
    const slot = TIME_SLOTS.find(s => s.start === start_time.substring(0, 5));
    const end_time = slot!.end;

    // Check for blocked times
    const { data: blocked } = await supabase
      .from('blocked_times')
      .select('id')
      .eq('date', date)
      .lte('start_time', start_time)
      .gt('end_time', start_time)
      .limit(1);

    if (blocked && blocked.length > 0) {
      return NextResponse.json({ error: 'This time slot is blocked' }, { status: 409 });
    }

    // Check for existing approved or pending bookings
    const { data: existing } = await supabase
      .from('bookings')
      .select('id, status')
      .eq('date', date)
      .eq('start_time', start_time)
      .in('status', ['approved', 'pending']);

    if (existing && existing.length > 0) {
      return NextResponse.json({ error: 'This time slot is already taken' }, { status: 409 });
    }

    // Create the booking
    const { data: booking, error: insertError } = await supabase
      .from('bookings')
      .insert({
        user_id: user.id,
        date,
        start_time,
        end_time,
        status: 'pending',
        payment_status: 'unpaid',
      })
      .select()
      .single();

    if (insertError) {
      console.error('Booking insert error:', insertError);
      return NextResponse.json({ error: insertError.message || 'Failed to create booking' }, { status: 500 });
    }

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    console.error('Booking create error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
