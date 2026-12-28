import { X } from 'lucide-react';
import type { ComponentProps, JSX, ReactNode } from 'react';
import { useTranslations } from 'use-intl';

import { IconButton } from '@/shared/kit/icon-button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/shared/ui/dialog';

interface ModalProps {
  title: string;
  isOpen: boolean;
  isLocked?: boolean;
  finalFocus?: ComponentProps<typeof DialogContent>['finalFocus'];
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ title, isOpen, isLocked = false, finalFocus, onClose, children }: ModalProps): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  const closeUnlocked = (): void => {
    if (!isLocked) {
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={closeUnlocked}
    >
      <DialogContent
        showCloseButton={false}
        finalFocus={finalFocus}
        className="top-auto bottom-0 left-0 max-h-dvh max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-t-2xl rounded-b-none px-4 pt-4 pb-5 text-base shadow-lg sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:p-6"
      >
        <DialogTitle className="flex min-h-11 items-center pr-13 text-xl leading-tight font-semibold wrap-anywhere">
          {title}
        </DialogTitle>
        {children}
        <DialogClose
          disabled={isLocked}
          render={
            <IconButton
              variant="ghost"
              aria-label={t('close')}
              className="absolute top-4 right-4 bg-muted sm:top-6 sm:right-6"
            />
          }
        >
          <X />
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
