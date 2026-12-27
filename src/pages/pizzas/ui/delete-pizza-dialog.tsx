import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Pizza, useDeletePizza } from '@/entities/pizza';
import { ConfirmDialog } from '@/shared/kit';

interface DeletePizzaDialogProps {
  pizza: Pizza;
  isOpen: boolean;
  finalFocus: () => HTMLElement | boolean | null;
  onClose: () => void;
}

export function DeletePizzaDialog({ pizza, isOpen, finalFocus, onClose }: DeletePizzaDialogProps): JSX.Element {
  const t = useTranslations();
  const { isDeleting, deleteById } = useDeletePizza(onClose);

  return (
    <ConfirmDialog
      title={t('pizza.deleteTitle', { nameUa: pizza.nameUa, nameEn: pizza.nameEn })}
      text={t('pizza.deleteText')}
      confirmLabel={t(isDeleting ? 'kit.deleting' : 'kit.delete')}
      isOpen={isOpen}
      isPending={isDeleting}
      finalFocus={finalFocus}
      onConfirm={() => deleteById(pizza.id)}
      onClose={onClose}
    />
  );
}
