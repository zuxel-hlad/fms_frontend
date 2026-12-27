import { Plus } from 'lucide-react';
import type { JSX, Ref } from 'react';
import { useTranslations } from 'use-intl';

import { ActionButton } from '@/shared/kit';

interface AddExtraIngredientButtonProps {
  ref: Ref<HTMLButtonElement>;
  onClick: () => void;
}

export function AddExtraIngredientButton({ ref, onClick }: AddExtraIngredientButtonProps): JSX.Element {
  const t = useTranslations<'extraIngredient'>('extraIngredient');

  return (
    <ActionButton
      ref={ref}
      className="h-11 gap-1.5 px-3.5 text-[15px]"
      onClick={onClick}
    >
      <Plus
        strokeWidth={2.5}
        className="size-4.5"
      />
      {t('add')}
    </ActionButton>
  );
}
