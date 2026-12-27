import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import type { ExtraIngredient } from '@/entities/extra-ingredient';
import { EditDeleteItems, RowMenu } from '@/shared/kit';

interface ExtraIngredientMenuProps {
  extraIngredient: ExtraIngredient;
  onEdit: (extraIngredient: ExtraIngredient) => void;
  onDelete: (extraIngredient: ExtraIngredient) => void;
}

export function ExtraIngredientMenu({ extraIngredient, onEdit, onDelete }: ExtraIngredientMenuProps): JSX.Element {
  const t = useTranslations<'extraIngredient'>('extraIngredient');

  return (
    <RowMenu label={t('actions', { ...extraIngredient })}>
      <EditDeleteItems
        onEdit={() => onEdit(extraIngredient)}
        onDelete={() => onDelete(extraIngredient)}
      />
    </RowMenu>
  );
}
