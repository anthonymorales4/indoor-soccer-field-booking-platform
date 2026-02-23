'use client';

import { useState, useEffect } from 'react';
import { isPaymentExpired } from '@/lib/utils/date';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

interface PaymentDeadlineProps {
  deadline: string;
}

function getTimeRemaining(deadline: string): { hours: number; mins: number } {
  const ms = new Date(deadline).getTime() - Date.now();
  if (ms <= 0) return { hours: 0, mins: 0 };
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const mins = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  return { hours, mins };
}

export function PaymentDeadline({ deadline }: PaymentDeadlineProps) {
  const t = useTranslations('AdminPayments');
  const [time, setTime] = useState(getTimeRemaining(deadline));
  const expired = isPaymentExpired(deadline);

  useEffect(() => {
    if (expired) return;

    const interval = setInterval(() => {
      setTime(getTimeRemaining(deadline));
    }, 60000); // update every minute

    return () => clearInterval(interval);
  }, [deadline, expired]);

  const hoursLeft = new Date(deadline).getTime() - Date.now();
  const isUrgent = hoursLeft < 2 * 60 * 60 * 1000; // less than 2 hours

  let label: string;
  if (expired) {
    label = t('paymentExpired');
  } else if (time.hours > 0) {
    label = t('hoursRemaining', { hours: time.hours, mins: time.mins });
  } else {
    label = t('minsRemaining', { mins: time.mins });
  }

  return (
    <span
      className={cn(
        'text-xs font-medium',
        expired && 'text-red-600 dark:text-red-400',
        !expired && isUrgent && 'text-orange-600 dark:text-orange-400',
        !expired && !isUrgent && 'text-muted-foreground'
      )}
    >
      {label}
    </span>
  );
}
