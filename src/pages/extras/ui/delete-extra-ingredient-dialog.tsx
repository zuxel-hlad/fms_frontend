import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type ExtraIngredient, useDeleteExtraIngredient } from '@/entities/extra-ingredient';
import { ConfirmDialog } from '@/shared/kit';

interface DeleteExtraIngredientDialogProps {
  extraIngredient: ExtraIngredient;
  isOpen: boolean;
  finalFocus: () => HTMLElement | boolean | null;
  onClose: () => void;
}

export function DeleteExtraIngredientDialog({
  extraIngredient,
  isOpen,
  finalFocus,
  onClose,
}: DeleteExtraIngredientDialogProps): JSX.Element {
  const t = useTranslations();
  const { isDeleting, deleteById } = useDeleteExtraIngredient(onClose);

  return (
    <ConfirmDialog
      title={t('extraIngredient.deleteTitle', { ...extraIngredient })}
      text={t('extraIngredient.deleteText')}
      confirmLabel={t(isDeleting ? 'kit.deleting' : 'kit.delete')}
      isOpen={isOpen}
      isPending={isDeleting}
      finalFocus={finalFocus}
      onConfirm={() => deleteById(extraIngredient.id)}
      onClose={onClose}
    />
  );
}
