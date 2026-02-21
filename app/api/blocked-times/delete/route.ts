import { createClient } from '@/lib/supabase/server';
import { requireAdminApi } from '@/lib/utils/admin';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { error: authError } = await requireAdminApi(supabase);
    if (authError) return authError;

    const { blocked_time_id } = await request.json();

    if (!blocked_time_id) {
      return NextResponse.json({ error: 'blocked_time_id is required' }, { status: 400 });
    }

    const { error: deleteError } = await supabase
      .from('blocked_times')
      .delete()
      .eq('id', blocked_time_id);

    if (deleteError) {
      return NextResponse.json({ error: 'Failed to delete blocked time' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
