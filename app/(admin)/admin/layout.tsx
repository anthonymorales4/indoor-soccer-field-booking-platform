import { requireAdmin } from '@/lib/utils/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { NavBar } from '@/components/nav-bar';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { LayoutDashboard, ClipboardList, Calendar, Ban, CreditCard } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

const linkClass = 'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-white hover:text-foreground dark:hover:bg-zinc-900';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await requireAdmin();
  const t = await getTranslations('AdminLayout');

  const adminClient = createAdminClient();
  const { count } = await adminClient
    .from('bookings')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending');
  const pendingCount = count ?? 0;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <NavBar email={user.email} role={profile?.role} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          <aside className="w-full lg:w-56 shrink-0">
            <nav className="flex gap-1 lg:flex-col">
              <Link href="/admin/dashboard" className={linkClass}>
                <LayoutDashboard className="h-4 w-4" />
                {t('navDashboard')}
              </Link>
              <Link href="/admin/requests" className={linkClass}>
                <ClipboardList className="h-4 w-4" />
                {t('navRequests')}
                {pendingCount > 0 && (
                  <Badge variant="destructive" className="ml-auto h-5 min-w-5 px-1 text-xs">
                    {pendingCount}
                  </Badge>
                )}
              </Link>
              <Link href="/admin/calendar" className={linkClass}>
                <Calendar className="h-4 w-4" />
                {t('navCalendar')}
              </Link>
              <Link href="/admin/blocked" className={linkClass}>
                <Ban className="h-4 w-4" />
                {t('navBlockedTimes')}
              </Link>
              <Link href="/admin/payments" className={linkClass}>
                <CreditCard className="h-4 w-4" />
                {t('navPayments')}
              </Link>
            </nav>
          </aside>
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
