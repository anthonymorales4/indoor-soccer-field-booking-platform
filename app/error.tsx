'use client';

import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('Errors');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <h1 className="text-2xl font-bold">{t('somethingWentWrong')}</h1>
      <p className="mt-2 text-muted-foreground">{t('unexpectedError')}</p>
      <Button className="mt-6" onClick={() => reset()}>
        {t('tryAgain')}
      </Button>
    </div>
  );
}
