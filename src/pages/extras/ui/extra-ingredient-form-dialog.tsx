import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type ExtraIngredient, SAVE_EXTRA_INGREDIENT_MUTATION_KEY } from '@/entities/extra-ingredient';
import { Modal } from '@/shared/kit';
import { useSaving } from '@/shared/lib/use-saving';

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
  const { isSaving } = useSaving(SAVE_EXTRA_INGREDIENT_MUTATION_KEY);

  const title = extraIngredient ? t('editTitle', { ...extraIngredient }) : t('newTitle');

  return (
    <Modal
      title={title}
      isOpen={isOpen}
      isLocked={isSaving}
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
