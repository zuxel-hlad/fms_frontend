import { Search } from 'lucide-react';
import { Fragment, type JSX, useState } from 'react';
import { useTranslations } from 'use-intl';

import { usePizzaFilters } from '@/entities/pizza';
import { FilterField, FiltersDialog, ResetFiltersButton } from '@/shared/kit';

import { PizzaPriceFields } from './pizza-price-fields';
import { PizzaSortMenu } from './pizza-sort-menu';

export function PizzaFilters(): JSX.Element {
  const t = useTranslations();
  const { filters, isFiltered, changeFilter, resetFilters } = usePizzaFilters();
  const [resetCount, setResetCount] = useState<number>(0);

  const activeCount = [filters.priceMin, filters.priceMax, filters.sort].filter(Boolean).length;

  const resetFields = (): void => {
    resetFilters();
    setResetCount((prev) => prev + 1);
  };

  return (
    <div
      role="search"
      className="flex min-w-0 flex-1 items-end gap-2.5"
    >
      <Fragment key={resetCount}>
        <FilterField
          label={t('kit.search')}
          icon={Search}
          placeholder={t('pizza.searchHint')}
          value={filters.search}
          className="flex-1"
          onApply={(search) => changeFilter('search', search)}
        />
        <PizzaPriceFields className="w-28 max-md:hidden" />
      </Fragment>
      <PizzaSortMenu className="w-48 max-md:hidden" />
      <ResetFiltersButton
        isFiltered={isFiltered}
        className="h-11 px-4 text-[15px] max-md:hidden"
        onReset={resetFields}
      />
      <FiltersDialog
        activeCount={activeCount}
        isFiltered={isFiltered}
        className="md:hidden"
        onReset={resetFields}
      >
        <PizzaPriceFields key={resetCount} />
        <PizzaSortMenu />
      </FiltersDialog>
    </div>
  );
}
