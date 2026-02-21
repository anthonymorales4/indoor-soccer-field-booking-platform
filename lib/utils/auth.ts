import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Profile } from '@/types';

export async function getCurrentUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return { user, profile: profile as Profile | null };
}

export async function requireAuth() {
  const result = await getCurrentUser();

  if (!result?.user) {
    redirect('/login');
  }

  return result;
}

export async function requireAdmin() {
  const result = await requireAuth();

  if (result.profile?.role !== 'admin') {
    redirect('/dashboard');
  }

  return result;
}
