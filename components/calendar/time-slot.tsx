'use client';

import { cn } from '@/lib/utils';

interface TimeSlotProps {
  startTime: string;
  endTime: string;
  label: string;
  status: 'available' | 'pending' | 'booked' | 'blocked';
  onClick?: () => void;
}

const statusStyles = {
  available: 'bg-green-50 border-green-200 text-green-800 hover:bg-green-100 cursor-pointer dark:bg-green-950 dark:border-green-800 dark:text-green-200 dark:hover:bg-green-900',
  pending: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950 dark:border-blue-800 dark:text-blue-200',
  booked: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950 dark:border-red-800 dark:text-red-200',
  blocked: 'bg-zinc-100 border-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-400',
};

const statusLabels = {
  available: 'Available',
  pending: 'Pending',
  booked: 'Booked',
  blocked: 'Blocked',
};

export function TimeSlot({ label, status, onClick }: TimeSlotProps) {
  return (
    <button
      type="button"
      onClick={status === 'available' ? onClick : undefined}
      disabled={status !== 'available'}
      className={cn(
        'flex items-center justify-between rounded-md border px-4 py-3 text-sm font-medium transition-colors',
        statusStyles[status],
        status !== 'available' && 'cursor-not-allowed opacity-75'
      )}
    >
      <span>{label}</span>
      <span className="text-xs font-normal">{statusLabels[status]}</span>
    </button>
  );
}
