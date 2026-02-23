'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { formatDate, formatTime } from '@/lib/utils/date';
import { useTranslations } from 'next-intl';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  date: string;
  startTime: string;
  endTime: string;
}

export function BookingModal({ open, onClose, onSuccess, date, startTime, endTime }: BookingModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const t = useTranslations('BookingModal');
  const tCommon = useTranslations('Common');

  async function handleSubmit() {
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          start_time: startTime,
          end_time: endTime,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t('createError'));
        setLoading(false);
        return;
      }

      onSuccess();
    } catch {
      setError(t('tryAgainDesc'));
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('heading')}</DialogTitle>
          <DialogDescription>{t('subtitle')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t('date')}</span>
            <span className="font-medium">{formatDate(date)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t('time')}</span>
            <span className="font-medium">{formatTime(startTime)} - {formatTime(endTime)}</span>
          </div>
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
            {error}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            {tCommon('cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? t('submitting') : t('submitRequest')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
