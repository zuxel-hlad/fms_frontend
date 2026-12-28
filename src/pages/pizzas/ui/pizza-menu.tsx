import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import type { Pizza } from '@/entities/pizza';
import { EditDeleteItems, RowMenu } from '@/shared/kit';

interface PizzaMenuProps {
  pizza: Pizza;
  onEdit: (pizza: Pizza) => void;
  onDelete: (pizza: Pizza) => void;
}

export function PizzaMenu({ pizza, onEdit, onDelete }: PizzaMenuProps): JSX.Element {
  const t = useTranslations<'pizza'>('pizza');

  return (
    <RowMenu label={t('actions', { nameUa: pizza.nameUa, nameEn: pizza.nameEn })}>
      <EditDeleteItems
        onEdit={() => onEdit(pizza)}
        onDelete={() => onDelete(pizza)}
      />
    </RowMenu>
  );
}
