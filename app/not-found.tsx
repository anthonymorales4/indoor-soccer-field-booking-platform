import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getTranslations } from 'next-intl/server';

export default async function NotFound() {
  const t = await getTranslations('Errors');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <h1 className="text-4xl font-bold">{t('notFoundHeading')}</h1>
      <p className="mt-2 text-muted-foreground">{t('notFoundDesc')}</p>
      <Link href="/" className="mt-6">
        <Button>{t('goHome')}</Button>
      </Link>
    </div>
  );
}
