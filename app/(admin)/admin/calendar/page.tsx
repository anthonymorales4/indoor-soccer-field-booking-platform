import { AdminCalendar } from '@/components/calendar/admin-calendar';
import { getTranslations } from 'next-intl/server';

export default async function AdminCalendarPage() {
  const t = await getTranslations('AdminCalendar');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('heading')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>
      <AdminCalendar />
    </div>
  );
}
