'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TIME_SLOTS } from '@/lib/utils/date';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

interface BlockedTimeFormProps {
  onSuccess: () => void;
}

export function BlockedTimeForm({ onSuccess }: BlockedTimeFormProps) {
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const t = useTranslations('AdminBlocked');

  // Filter end times to be after start time
  const endTimeOptions = TIME_SLOTS.filter(
    slot => !startTime || slot.start > startTime
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!date || !startTime || !endTime) {
      toast.error(t('formRequired'));
      return;
    }

    setLoading(true);

    const res = await fetch('/api/blocked-times/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date,
        start_time: startTime,
        end_time: endTime,
        reason,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.error || t('formError'));
    } else {
      const msg = data.auto_denied_count > 0
        ? t('formSuccessWithDenied', { count: data.auto_denied_count })
        : t('formSuccess');
      toast.success(msg);
      setDate('');
      setStartTime('');
      setEndTime('');
      setReason('');
      onSuccess();
    }

    setLoading(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t('formTitle')}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="block-date">{t('formDate')}</Label>
            <Input
              id="block-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('formStartTime')}</Label>
              <Select value={startTime} onValueChange={(v) => { setStartTime(v); setEndTime(''); }}>
                <SelectTrigger>
                  <SelectValue placeholder={t('formStartPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {TIME_SLOTS.map((slot) => (
                    <SelectItem key={slot.start} value={slot.start}>
                      {slot.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('formEndTime')}</Label>
              <Select value={endTime} onValueChange={setEndTime}>
                <SelectTrigger>
                  <SelectValue placeholder={t('formEndPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {endTimeOptions.map((slot) => (
                    <SelectItem key={slot.end} value={slot.end}>
                      {TIME_SLOTS.find(s => s.start === slot.end)?.label || '11:00 PM'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">{t('formReason')}</Label>
            <Input
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('formReasonPlaceholder')}
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? t('formCreating') : t('formSubmit')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
