import { type LucideIcon, Trash2 } from 'lucide-react';
import type { ComponentProps, JSX } from 'react';
import { useTranslations } from 'use-intl';

import { ActionButton } from '@/shared/kit/action-button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/shared/ui/alert-dialog';

interface ConfirmDialogProps {
  Icon?: LucideIcon;
  title: string;
  text: string;
  confirmLabel: string;
  isOpen: boolean;
  isPending: boolean;
  finalFocus?: ComponentProps<typeof AlertDialogContent>['finalFocus'];
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  Icon = Trash2,
  title,
  text,
  confirmLabel,
  isOpen,
  isPending,
  finalFocus,
  onConfirm,
  onClose,
}: ConfirmDialogProps): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  const closeSettled = (): void => {
    if (!isPending) {
      onClose();
    }
  };

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={closeSettled}
    >
      <AlertDialogContent
        finalFocus={finalFocus}
        className="gap-3.5 rounded-2xl p-6 shadow-lg data-[size=default]:max-w-[calc(100%-2rem)] data-[size=default]:sm:max-w-110"
      >
        <span
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-xl bg-destructive-soft text-destructive"
        >
          <Icon className="size-6.5" />
        </span>
        <AlertDialogTitle className="text-[22px] leading-tight font-bold wrap-anywhere">{title}</AlertDialogTitle>
        <AlertDialogDescription className="text-[15px] leading-5.5 text-subtle-foreground">
          {text}
        </AlertDialogDescription>
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:*:flex-1">
          <AlertDialogCancel
            disabled={isPending}
            render={<ActionButton variant="outline" />}
          >
            {t('cancel')}
          </AlertDialogCancel>
          <ActionButton
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            isLoading={isPending}
            onClick={onConfirm}
          >
            {confirmLabel}
          </ActionButton>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
