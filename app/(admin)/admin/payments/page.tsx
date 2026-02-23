import { createAdminClient } from '@/lib/supabase/admin';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDateShort, formatTime } from '@/lib/utils/date';
import { BOOKING_PRICE } from '@/lib/stripe';
import { getTranslations } from 'next-intl/server';

export default async function AdminPaymentsPage() {
  const t = await getTranslations('AdminPayments');
  const adminClient = createAdminClient();

  const { data: bookings } = await adminClient
    .from('bookings')
    .select('*')
    .eq('status', 'approved')
    .eq('payment_status', 'unpaid')
    .order('payment_deadline', { ascending: true });

  // Resolve user emails
  const userIds = [...new Set((bookings ?? []).map((b) => b.user_id))];
  const emailMap: Record<string, string> = {};
  for (const userId of userIds) {
    const { data } = await adminClient.auth.admin.getUserById(userId);
    if (data?.user?.email) emailMap[userId] = data.user.email;
  }

  const rows = (bookings ?? []).map((b) => ({
    ...b,
    user_email: emailMap[b.user_id] || 'Unknown',
    expired: b.payment_deadline ? new Date(b.payment_deadline).getTime() < Date.now() : false,
  }));

  const activeRows = rows.filter((r) => !r.expired);
  const expiredRows = rows.filter((r) => r.expired);

  function DeadlineLabel({ deadline }: { deadline: string | null }) {
    if (!deadline) return <span className="text-muted-foreground text-sm">{t('noDeadline')}</span>;

    const ms = new Date(deadline).getTime() - Date.now();
    if (ms <= 0) return <Badge variant="destructive">{t('expired')}</Badge>;

    const hours = Math.floor(ms / (1000 * 60 * 60));
    const mins = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));

    const urgency = hours < 2 ? 'destructive' : hours < 6 ? 'secondary' : 'outline';
    const label = hours > 0
      ? t('hoursRemaining', { hours, mins })
      : t('minsRemaining', { mins });

    return <Badge variant={urgency}>{label}</Badge>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('heading')}</h1>
        <p className="text-muted-foreground">
          {t('subtitle', { price: BOOKING_PRICE })}
        </p>
      </div>

      {rows.length === 0 && (
        <div className="rounded-lg border bg-white p-8 text-center dark:bg-zinc-900">
          <p className="text-muted-foreground">{t('empty')}</p>
        </div>
      )}

      {activeRows.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {t('awaitingPayment', { count: activeRows.length })}
          </h2>
          {activeRows.map((booking) => (
            <Card key={booking.id}>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{formatDateShort(booking.date)}</span>
                    <span className="text-muted-foreground">
                      {formatTime(booking.start_time)} – {formatTime(booking.end_time)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{booking.user_email}</p>
                </div>
                <DeadlineLabel deadline={booking.payment_deadline} />
              </CardContent>
            </Card>
          ))}
        </section>
      )}

      {expiredRows.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {t('deadlineExpired', { count: expiredRows.length })}
          </h2>
          <p className="text-xs text-muted-foreground">{t('autoCancel')}</p>
          {expiredRows.map((booking) => (
            <Card key={booking.id} className="opacity-60">
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{formatDateShort(booking.date)}</span>
                    <span className="text-muted-foreground">
                      {formatTime(booking.start_time)} – {formatTime(booking.end_time)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{booking.user_email}</p>
                </div>
                <Badge variant="destructive">{t('expired')}</Badge>
              </CardContent>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
}
