import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { usePizzaFilters } from '@/entities/pizza';
import { FilterField } from '@/shared/kit';

interface PizzaPriceFieldsProps {
  className?: string;
}

export function PizzaPriceFields({ className }: PizzaPriceFieldsProps): JSX.Element {
  const t = useTranslations<'pizza'>('pizza');
  const { filters, changeFilter } = usePizzaFilters();

  return (
    <>
      <FilterField
        kind="integer"
        label={t('priceMin')}
        value={filters.priceMin}
        className={className}
        onApply={(priceMin) => changeFilter('priceMin', priceMin)}
      />
      <FilterField
        kind="integer"
        label={t('priceMax')}
        value={filters.priceMax}
        className={className}
        onApply={(priceMax) => changeFilter('priceMax', priceMax)}
      />
    </>
  );
}
