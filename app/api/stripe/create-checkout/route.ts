import { createClient } from '@/lib/supabase/server';
import { getStripe, BOOKING_PRICE, CURRENCY } from '@/lib/stripe';
import { isPaymentExpired, formatDate, formatTime } from '@/lib/utils/date';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { booking_id } = await request.json();

    if (!booking_id) {
      return NextResponse.json({ error: 'booking_id is required' }, { status: 400 });
    }

    // Fetch the booking
    const { data: booking } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', booking_id)
      .eq('user_id', user.id)
      .single();

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (booking.status !== 'approved') {
      return NextResponse.json({ error: 'Booking is not approved' }, { status: 400 });
    }

    if (booking.payment_status === 'paid') {
      return NextResponse.json({ error: 'Booking is already paid' }, { status: 400 });
    }

    if (isPaymentExpired(booking.payment_deadline)) {
      return NextResponse.json({ error: 'Payment deadline has passed' }, { status: 400 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const session = await getStripe().checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: CURRENCY,
            product_data: {
              name: 'Indoor Soccer Field Booking',
              description: `${formatDate(booking.date)} at ${formatTime(booking.start_time)}`,
            },
            unit_amount: BOOKING_PRICE * 100, // cents
          },
          quantity: 1,
        },
      ],
      metadata: {
        booking_id: booking.id,
        user_id: user.id,
      },
      success_url: `${appUrl}/dashboard?payment=success`,
      cancel_url: `${appUrl}/dashboard?payment=cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
