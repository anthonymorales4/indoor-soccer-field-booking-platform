import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Call the expire function via RPC
    const { error } = await supabase.rpc('expire_unpaid_bookings');

    if (error) {
      // Fallback: do the expiration via direct query
      await supabase
        .from('bookings')
        .update({ status: 'expired' })
        .eq('status', 'approved')
        .eq('payment_status', 'unpaid')
        .lt('payment_deadline', new Date().toISOString());
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
