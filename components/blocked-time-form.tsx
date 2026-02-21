'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TIME_SLOTS } from '@/lib/utils/date';
import { toast } from 'sonner';

interface BlockedTimeFormProps {
  onSuccess: () => void;
}

export function BlockedTimeForm({ onSuccess }: BlockedTimeFormProps) {
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  // Filter end times to be after start time
  const endTimeOptions = TIME_SLOTS.filter(
    slot => !startTime || slot.start > startTime
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!date || !startTime || !endTime) {
      toast.error('Please fill in all required fields');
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
      toast.error(data.error || 'Failed to create blocked time');
    } else {
      const msg = data.auto_denied_count > 0
        ? `Blocked time created. ${data.auto_denied_count} pending request(s) auto-denied.`
        : 'Blocked time created.';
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
        <CardTitle className="text-base">Block a Time Slot</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="block-date">Date</Label>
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
              <Label>Start Time</Label>
              <Select value={startTime} onValueChange={(v) => { setStartTime(v); setEndTime(''); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Start" />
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
              <Label>End Time</Label>
              <Select value={endTime} onValueChange={setEndTime}>
                <SelectTrigger>
                  <SelectValue placeholder="End" />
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
            <Label htmlFor="reason">Reason (optional)</Label>
            <Input
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Maintenance, Private event"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creating...' : 'Block Time'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
