import { createClient } from '@/lib/supabase/server';
import { requireAdminApi } from '@/lib/utils/admin';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { error: authError } = await requireAdminApi(supabase);
    if (authError) return authError;

    const { booking_id } = await request.json();

    if (!booking_id) {
      return NextResponse.json({ error: 'booking_id is required' }, { status: 400 });
    }

    const { data: booking } = await supabase
      .from('bookings')
      .select('status')
      .eq('id', booking_id)
      .single();

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (booking.status !== 'pending') {
      return NextResponse.json({ error: 'Booking is not in pending status' }, { status: 400 });
    }

    const { data: updated, error: updateError } = await supabase
      .from('bookings')
      .update({ status: 'denied' })
      .eq('id', booking_id)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json({ error: 'Failed to deny booking' }, { status: 500 });
    }

    return NextResponse.json({ booking: updated });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
