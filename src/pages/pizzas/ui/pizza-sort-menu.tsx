import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { PizzaSort, usePizzaFilters } from '@/entities/pizza';
import { SelectField } from '@/shared/kit';

const SORT_LABEL_KEYS = {
  [PizzaSort.NEWEST]: 'newest',
  [PizzaSort.PRICE_ASC]: 'priceAsc',
  [PizzaSort.PRICE_DESC]: 'priceDesc',
  [PizzaSort.CALORIES_ASC]: 'caloriesAsc',
  [PizzaSort.CALORIES_DESC]: 'caloriesDesc',
  [PizzaSort.LIKES_ASC]: 'likesAsc',
  [PizzaSort.LIKES_DESC]: 'likesDesc',
} as const;

interface PizzaSortMenuProps {
  className?: string;
}

export function PizzaSortMenu({ className }: PizzaSortMenuProps): JSX.Element {
  const t = useTranslations<'pizza'>('pizza');
  const { filters, changeFilter } = usePizzaFilters();

  return (
    <SelectField
      label={t('sort')}
      value={filters.sort}
      options={Object.values(PizzaSort).map((sort) => ({ value: sort, label: t(SORT_LABEL_KEYS[sort]) }))}
      className={className}
      onSelect={(sort) => changeFilter('sort', sort)}
    />
  );
}
