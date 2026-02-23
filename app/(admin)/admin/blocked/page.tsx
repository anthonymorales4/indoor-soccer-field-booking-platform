'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { BlockedTimeForm } from '@/components/blocked-time-form';
import { BlockedTime } from '@/types';
import { formatDateShort, formatTime } from '@/lib/utils/date';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

export default function AdminBlockedPage() {
  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>([]);
  const [loading, setLoading] = useState(true);
  const t = useTranslations('AdminBlocked');

  const fetchBlockedTimes = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('blocked_times')
      .select('*')
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    if (error) {
      toast.error(t('loadError'));
    } else {
      setBlockedTimes((data || []) as BlockedTime[]);
    }
    setLoading(false);
  }, [t]);

  useEffect(() => {
    fetchBlockedTimes();
  }, [fetchBlockedTimes]);

  async function handleDelete(id: string) {
    const res = await fetch('/api/blocked-times/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blocked_time_id: id }),
    });

    if (!res.ok) {
      toast.error(t('deleteError'));
    } else {
      toast.success(t('deleteSuccess'));
      fetchBlockedTimes();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('heading')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <BlockedTimeForm onSuccess={fetchBlockedTimes} />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('currentBlockedTimes')}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-12 animate-pulse rounded bg-muted" />
                ))}
              </div>
            )}

            {!loading && blockedTimes.length === 0 && (
              <p className="py-8 text-center text-muted-foreground">{t('empty')}</p>
            )}

            {!loading && blockedTimes.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('date')}</TableHead>
                    <TableHead>{t('time')}</TableHead>
                    <TableHead>{t('reason')}</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {blockedTimes.map((bt) => (
                    <TableRow key={bt.id}>
                      <TableCell>{formatDateShort(bt.date)}</TableCell>
                      <TableCell>
                        {formatTime(bt.start_time)} - {formatTime(bt.end_time)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {bt.reason || '—'}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(bt.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
