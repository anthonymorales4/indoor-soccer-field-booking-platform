'use client';

import { Booking } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDateShort, formatTime, isPaymentExpired } from '@/lib/utils/date';

interface BookingCardProps {
  booking: Booking & { user_email?: string };
  showUser?: boolean;
  onApprove?: (id: string) => void;
  onDeny?: (id: string) => void;
  onCancel?: (id: string) => void;
  onPay?: (id: string) => void;
  loading?: boolean;
}

const statusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  approved: 'default',
  denied: 'destructive',
  cancelled: 'outline',
  expired: 'outline',
};

const statusLabel: Record<string, string> = {
  pending: 'Pending',
  approved: 'Approved',
  denied: 'Denied',
  cancelled: 'Cancelled',
  expired: 'Expired',
};

const paymentLabel: Record<string, string> = {
  paid: 'Paid',
  unpaid: 'Unpaid',
};

export function BookingCard({
  booking,
  showUser = false,
  onApprove,
  onDeny,
  onCancel,
  onPay,
  loading = false,
}: BookingCardProps) {
  const expired = booking.status === 'approved' &&
    booking.payment_status === 'unpaid' &&
    isPaymentExpired(booking.payment_deadline);

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">
              {formatDateShort(booking.date)}
            </span>
            <span className="text-muted-foreground">
              {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={statusVariant[booking.status]}>
              {expired ? 'Expired' : statusLabel[booking.status]}
            </Badge>
            {booking.status === 'approved' && !expired && (
              <Badge variant={booking.payment_status === 'paid' ? 'default' : 'outline'}>
                {paymentLabel[booking.payment_status]}
              </Badge>
            )}
            {showUser && booking.user_email && (
              <span className="text-sm text-muted-foreground">{booking.user_email}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {booking.status === 'pending' && onApprove && (
            <Button size="sm" onClick={() => onApprove(booking.id)} disabled={loading}>
              Approve
            </Button>
          )}
          {booking.status === 'pending' && onDeny && (
            <Button size="sm" variant="destructive" onClick={() => onDeny(booking.id)} disabled={loading}>
              Deny
            </Button>
          )}
          {booking.status === 'approved' && booking.payment_status === 'unpaid' && !expired && onPay && (
            <Button size="sm" onClick={() => onPay(booking.id)} disabled={loading}>
              Pay Now
            </Button>
          )}
          {(booking.status === 'pending' || booking.status === 'approved') && !expired && onCancel && (
            <Button size="sm" variant="outline" onClick={() => onCancel(booking.id)} disabled={loading}>
              Cancel
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
