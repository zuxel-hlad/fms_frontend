import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { ActionButton } from '@/shared/kit/action-button';
import { cn } from '@/shared/lib/utils';

interface ResetFiltersButtonProps {
  isFiltered: boolean;
  className?: string;
  onReset: () => void;
}

export function ResetFiltersButton({ isFiltered, className, onReset }: ResetFiltersButtonProps): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  return (
    <ActionButton
      focusableWhenDisabled
      variant="outline"
      disabled={!isFiltered}
      className={cn('aria-disabled:text-disabled-foreground', className)}
      onClick={onReset}
    >
      {t('reset')}
    </ActionButton>
  );
}
