import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Pizza, usePizzaSaving } from '@/entities/pizza';
import { Modal } from '@/shared/kit';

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
  const { isPizzaSaving } = usePizzaSaving();

  const title = pizza ? t('editTitle', { nameUa: pizza.nameUa, nameEn: pizza.nameEn }) : t('newTitle');

  return (
    <Modal
      title={title}
      isOpen={isOpen}
      isLocked={isPizzaSaving}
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
