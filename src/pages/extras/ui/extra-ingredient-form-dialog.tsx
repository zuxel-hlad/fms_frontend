import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type ExtraIngredient, useExtraIngredientSaving } from '@/entities/extra-ingredient';
import { Modal } from '@/shared/kit';

import { ExtraIngredientForm } from './extra-ingredient-form';

interface ExtraIngredientFormDialogProps {
  extraIngredient?: ExtraIngredient;
  isOpen: boolean;
  finalFocus: () => HTMLElement | boolean | null;
  onClose: () => void;
}

export function ExtraIngredientFormDialog({
  extraIngredient,
  isOpen,
  finalFocus,
  onClose,
}: ExtraIngredientFormDialogProps): JSX.Element {
  const t = useTranslations<'extraIngredient'>('extraIngredient');
  const { isExtraIngredientSaving } = useExtraIngredientSaving();

  const title = extraIngredient ? t('editTitle', { ...extraIngredient }) : t('newTitle');

  return (
    <Modal
      title={title}
      isOpen={isOpen}
      isLocked={isExtraIngredientSaving}
      finalFocus={finalFocus}
      onClose={onClose}
    >
      <ExtraIngredientForm
        extraIngredient={extraIngredient}
        onClose={onClose}
      />
    </Modal>
  );
}
