'use client';

import { useState, useEffect } from 'react';
import { getPaymentTimeRemaining, isPaymentExpired } from '@/lib/utils/date';
import { cn } from '@/lib/utils';

interface PaymentDeadlineProps {
  deadline: string;
}

export function PaymentDeadline({ deadline }: PaymentDeadlineProps) {
  const [timeLeft, setTimeLeft] = useState(getPaymentTimeRemaining(deadline));
  const expired = isPaymentExpired(deadline);

  useEffect(() => {
    if (expired) return;

    const interval = setInterval(() => {
      setTimeLeft(getPaymentTimeRemaining(deadline));
    }, 60000); // update every minute

    return () => clearInterval(interval);
  }, [deadline, expired]);

  const hoursLeft = new Date(deadline).getTime() - Date.now();
  const isUrgent = hoursLeft < 2 * 60 * 60 * 1000; // less than 2 hours

  return (
    <span
      className={cn(
        'text-xs font-medium',
        expired && 'text-red-600 dark:text-red-400',
        !expired && isUrgent && 'text-orange-600 dark:text-orange-400',
        !expired && !isUrgent && 'text-muted-foreground'
      )}
    >
      {expired ? 'Payment expired' : timeLeft}
    </span>
  );
}
