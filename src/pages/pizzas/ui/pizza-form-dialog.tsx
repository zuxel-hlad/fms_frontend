import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Pizza, SAVE_PIZZA_MUTATION_KEY } from '@/entities/pizza';
import { Modal } from '@/shared/kit';
import { useSaving } from '@/shared/lib/use-saving';

import { PizzaForm } from './pizza-form';

interface PizzaFormDialogProps {
  pizza?: Pizza;
  isOpen: boolean;
  finalFocus: () => HTMLElement | boolean | null;
  onSaved: () => void;
  onClose: () => void;
}

export function PizzaFormDialog({ pizza, isOpen, finalFocus, onSaved, onClose }: PizzaFormDialogProps): JSX.Element {
  const t = useTranslations<'pizza'>('pizza');
  const { isSaving } = useSaving(SAVE_PIZZA_MUTATION_KEY);

  const title = pizza ? t('editTitle', { nameUa: pizza.nameUa, nameEn: pizza.nameEn }) : t('newTitle');

  return (
    <Modal
      title={title}
      isOpen={isOpen}
      isLocked={isSaving}
      finalFocus={finalFocus}
      onClose={onClose}
    >
      <PizzaForm
        pizza={pizza}
        onSaved={onSaved}
        onCancel={onClose}
      />
    </Modal>
  );
}
