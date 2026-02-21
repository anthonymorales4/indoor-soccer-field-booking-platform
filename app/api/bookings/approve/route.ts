import { createClient } from '@/lib/supabase/server';
import { requireAdminApi } from '@/lib/utils/admin';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { error: authError, user } = await requireAdminApi(supabase);
    if (authError) return authError;

    const { booking_id } = await request.json();

    if (!booking_id) {
      return NextResponse.json({ error: 'booking_id is required' }, { status: 400 });
    }

    // Fetch the booking
    const { data: booking } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', booking_id)
      .single();

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (booking.status !== 'pending') {
      return NextResponse.json({ error: 'Booking is not in pending status' }, { status: 400 });
    }

    const now = new Date();
    const deadline = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const { data: updated, error: updateError } = await supabase
      .from('bookings')
      .update({
        status: 'approved',
        approved_at: now.toISOString(),
        payment_deadline: deadline.toISOString(),
      })
      .eq('id', booking_id)
      .select()
      .single();

    if (updateError) {
      if (updateError.code === '23505') {
        return NextResponse.json(
          { error: 'Another booking already approved for this time slot' },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: 'Failed to approve booking' }, { status: 500 });
    }

    return NextResponse.json({ booking: updated });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
