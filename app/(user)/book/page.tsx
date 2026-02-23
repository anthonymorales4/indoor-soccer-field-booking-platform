import { AvailabilityCalendar } from '@/components/calendar/availability-calendar';
import { getTranslations } from 'next-intl/server';

export default async function BookPage() {
  const t = await getTranslations('Book');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('heading')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>
      <AvailabilityCalendar />
    </div>
  );
}
