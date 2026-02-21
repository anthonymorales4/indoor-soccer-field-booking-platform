'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface CancelBookingModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPaid: boolean;
  loading?: boolean;
}

export function CancelBookingModal({
  open,
  onClose,
  onConfirm,
  isPaid,
  loading = false,
}: CancelBookingModalProps) {
  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            {isPaid ? (
              <>
                <span className="block font-semibold text-red-600 dark:text-red-400">
                  You have already paid for this booking. Cancelling will NOT issue a refund.
                </span>
                <span className="block">
                  Are you sure you want to cancel?
                </span>
              </>
            ) : (
              <span>Are you sure you want to cancel this booking?</span>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Go Back</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading ? 'Cancelling...' : 'Yes, Cancel Booking'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
