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
import { useTranslations } from 'next-intl';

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
  const t = useTranslations('CancelModal');
  const tCommon = useTranslations('Common');

  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('heading')}</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            {isPaid ? (
              <>
                <span className="block font-semibold text-red-600 dark:text-red-400">
                  {t('paidWarning')}
                </span>
                <span className="block">
                  {t('confirm')}
                </span>
              </>
            ) : (
              <span>{t('confirmUnpaid')}</span>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>{tCommon('goBack')}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading ? t('cancelling') : t('confirmButton')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
